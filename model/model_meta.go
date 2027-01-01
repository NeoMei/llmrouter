package model

import (
	"errors"
	"fmt"
	"slices"
	"sort"
	"strconv"
	"strings"
	"sync"

	"github.com/QuantumNous/new-api/common"

	"gorm.io/gorm"
)

const (
	NameRuleExact = iota
	NameRulePrefix
	NameRuleContains
	NameRuleSuffix
)

type ModelSquareState string

const (
	ModelSquareVisible     ModelSquareState = "visible"
	ModelSquareUnavailable ModelSquareState = "unavailable"
	ModelSquareHidden      ModelSquareState = "hidden"
	ModelSquarePartial     ModelSquareState = "partial"
)

type BoundChannel struct {
	Name string `json:"name"`
	Type int    `json:"type"`
}

type Model struct {
	Id                 int            `json:"id"`
	ModelName          string         `json:"model_name" gorm:"size:128;not null;uniqueIndex:uk_model_name_delete_at,priority:1"`
	Description        string         `json:"description,omitempty" gorm:"type:text"`
	Icon               string         `json:"icon,omitempty" gorm:"type:varchar(128)"`
	Tags               string         `json:"tags,omitempty" gorm:"type:varchar(255)"`
	VendorID           int            `json:"vendor_id,omitempty" gorm:"index"`
	Endpoints          string         `json:"endpoints,omitempty" gorm:"type:text"`
	SupportedEndpoints []string       `json:"supported_endpoints,omitempty" gorm:"-"`
	Status             int            `json:"status" gorm:"default:1"`
	SyncOfficial       int            `json:"sync_official" gorm:"default:1"`
	CreatedTime        int64          `json:"created_time" gorm:"bigint"`
	UpdatedTime        int64          `json:"updated_time" gorm:"bigint"`
	DeletedAt          gorm.DeletedAt `json:"-" gorm:"index;uniqueIndex:uk_model_name_delete_at,priority:2"`

	BoundChannels []BoundChannel `json:"bound_channels,omitempty" gorm:"-"`
	EnableGroups  []string       `json:"enable_groups,omitempty" gorm:"-"`
	QuotaTypes    []int          `json:"quota_types,omitempty" gorm:"-"`
	NameRule      int            `json:"name_rule" gorm:"default:0"`

	DisplayName      string   `json:"display_name,omitempty" gorm:"-"`
	CompatibilityIDs []string `json:"compatibility_ids,omitempty" gorm:"-"`

	MatchedModels []string `json:"matched_models,omitempty" gorm:"-"`
	MatchedCount  int      `json:"matched_count,omitempty" gorm:"-"`

	HasMetadata            bool             `json:"has_metadata" gorm:"-"`
	ConfiguredChannelCount int              `json:"configured_channel_count" gorm:"-"`
	SquareState            ModelSquareState `json:"square_state" gorm:"-"`
}

// MatchesName applies a metadata rule to a concrete channel model name.
func (mi *Model) MatchesName(name string) bool {
	switch mi.NameRule {
	case NameRulePrefix:
		return strings.HasPrefix(name, mi.ModelName)
	case NameRuleSuffix:
		return strings.HasSuffix(name, mi.ModelName)
	case NameRuleContains:
		return strings.Contains(name, mi.ModelName)
	default:
		return name == mi.ModelName
	}
}

// resolveModelMetadata preserves catalog precedence: exact, prefix, suffix,
// then contains. The first matching record within a rule type wins.
func resolveModelMetadata(records []Model, names []string) map[string]*Model {
	resolved := make(map[string]*Model)
	for i := range records {
		if records[i].NameRule == NameRuleExact {
			resolved[records[i].ModelName] = &records[i]
		}
	}
	for _, rule := range []int{NameRulePrefix, NameRuleSuffix, NameRuleContains} {
		for i := range records {
			metadata := &records[i]
			if metadata.NameRule != rule {
				continue
			}
			for _, name := range names {
				if _, exists := resolved[name]; !exists && metadata.MatchesName(name) {
					resolved[name] = metadata
				}
			}
		}
	}
	return resolved
}

// FillModelSquareStates applies the same metadata policy as the public catalog
// to live routes, then aggregates concrete models for metadata rule rows.
func FillModelSquareStates(rows []*Model, configured map[string][]int, connections []ModelConnection) error {
	var metadata []Model
	if err := DB.Find(&metadata).Error; err != nil {
		return err
	}
	nameSet := make(map[string]struct{}, len(configured))
	for name := range configured {
		nameSet[name] = struct{}{}
	}
	for _, row := range rows {
		if row != nil && row.NameRule == NameRuleExact {
			nameSet[row.ModelName] = struct{}{}
		}
	}
	names := make([]string, 0, len(nameSet))
	for name := range nameSet {
		names = append(names, name)
	}
	resolved := resolveModelMetadata(metadata, names)
	available := make(map[string]bool)
	for _, connection := range connections {
		available[connection.Model] = true
	}
	states := make(map[string]ModelSquareState, len(names))
	for _, name := range names {
		state := ModelSquareUnavailable
		if policy := resolved[name]; policy != nil && policy.Status != 1 {
			state = ModelSquareHidden
		} else if available[name] {
			state = ModelSquareVisible
		}
		states[name] = state
	}
	for _, row := range rows {
		if row == nil {
			continue
		}
		if row.NameRule == NameRuleExact {
			row.SquareState = states[row.ModelName]
			continue
		}
		total, visible, hidden := 0, 0, 0
		for name := range configured {
			if !row.MatchesName(name) {
				continue
			}
			total++
			switch states[name] {
			case ModelSquareVisible:
				visible++
			case ModelSquareHidden:
				hidden++
			}
		}
		row.SquareState = ModelSquareUnavailable
		switch {
		case total == 0:
			if row.Status != 1 {
				row.SquareState = ModelSquareHidden
			}
		case hidden == total:
			row.SquareState = ModelSquareHidden
		case visible == total:
			row.SquareState = ModelSquareVisible
		case visible > 0:
			row.SquareState = ModelSquarePartial
		}
	}
	return nil
}

// GetConfiguredModelChannels includes disabled channels and reads no credentials.
func GetConfiguredModelChannels() (map[string][]int, error) {
	var channels []Channel
	if err := DB.Select("id", "models").Find(&channels).Error; err != nil {
		return nil, err
	}
	configured := make(map[string][]int)
	for _, channel := range channels {
		for _, name := range normalizeLookupValues(channel.GetModels()) {
			configured[name] = append(configured[name], channel.Id)
		}
	}
	return configured, nil
}

const CatalogFamiliesOptionKey = "CatalogFamilies"

// CatalogFamily defines a canonical model display name and its verified
// compatibility/snapshot IDs. Can be customized at runtime via the
// CatalogFamilies option without rebuilding the gateway.
type CatalogFamily struct {
	Label   string   `json:"label"`
	Aliases []string `json:"aliases,omitempty"`
}

// Only explicitly verified IDs share a catalog entry. Relay dispatch and billing
// continue to use the requested ID (including pinned snapshots and speed tiers).
var defaultCatalogFamilies = map[string]CatalogFamily{
	"deepseek-flash": {
		Label: "DeepSeek V4.1 Flash",
		Aliases: []string{
			"deepseek-v4.1-flash-1214", "deepseek-v4-1-flash-261214", "vanchin/deepseek-v4.1-flash-1214",
			"deepseek-v4-1-flash-261017", "deepseek-v4.1-flash-1017", "vanchin/deepseek-v4.1-flash-1017",
			"deepseek-v4-1-flash-economy-261017",
			"DeepSeek-V4.1-Flash", "DeepSeek-V4.1-Flash-1214", "DeepSeek-V4.1-Flash-1017",
		},
	},
	"deepseek-v4-1-flash-economy-261017": {Label: "DeepSeek V4.1 Flash Economy"},
	"DeepSeek-V4-Flash": {
		Label:   "DeepSeek V4 Flash",
		Aliases: []string{"DeepSeek-V4-Flash-0731", "DeepSeek-V4-Flash-A"},
	},
	"deepseek-v4-pro": {
		Label: "DeepSeek V4 Pro",
		Aliases: []string{
			"vanchin/deepseek-v4-pro", "deepseek-v4-pro-0813", "deepseek-v4-pro-ga-260813",
			"DeepSeek-V4-Pro", "DeepSeek-V4-Pro-0813", "DeepSeek-V4-Pro-0817", "DeepSeek-V4-Pro-A",
		},
	},
	"glm-5": {
		Aliases: []string{"GLM-5-Pro"},
	},
	"GLM-5.1": {
		Aliases: []string{"GLM-5.1-A"},
	},
	"glm-5.3": {
		Aliases: []string{"GLM-5.3"},
	},
	"glm-5.3-flash": {
		Label:   "GLM-5.3 Flash",
		Aliases: []string{"ZHIPU/GLM-5.3-Flash", "glm-5-3-flash-260828", "GLM-5.3-Flash"},
	},
	"kimi-k2.5": {
		Aliases: []string{"Kimi-K2.5-A"},
	},
	"kimi-k2.7-code": {
		Label:   "Kimi K2.7 Code",
		Aliases: []string{"kimi/kimi-k2.7-code", "Kimi-K2.7-Code-A"},
	},
	"k3": {
		Aliases: []string{"Kimi-K3", "Kimi-K3-A"},
	},
	"kimi-k3.1-pro": {
		Label:   "Kimi K3.1 Pro",
		Aliases: []string{"k3.1-pro", "kimi-k3-1-pro-261024", "kimi/kimi-k3.1-pro", "Kimi-K3.1-Pro"},
	},
	"k3.1-pro-highspeed":        {Label: "Kimi K3.1 Pro Highspeed"},
	"kimi-for-coding-highspeed": {Label: "Kimi K2.7 Code Highspeed"},
	"kimi-k3.2-flash": {
		Label:   "Kimi K3.2 Flash",
		Aliases: []string{"k3.2-flash"},
	},
	"MiniMax-M2.5": {
		Aliases: []string{"MiniMax-M2.5-A"},
	},
	"qwen3.6-plus": {
		Aliases: []string{"Qwen3.6-Plus-A"},
	},
	"qwen3.7-plus": {
		Aliases: []string{"Qwen3.7-Plus-A"},
	},
	"qwen3.8-max": {
		Label:   "Qwen3.8-Max",
		Aliases: []string{"qwen3.8-max-0902", "Qwen3.8-Max"},
	},
	"text-embedding-v4": {
		Aliases: []string{"Text-Embedding-V4-A"},
	},
	"gte-rerank-v2": {
		Aliases: []string{"GTE-Rerank-V2-A"},
	},
	"TeleChat3-438B-A24B": {
		Aliases: []string{"TeleChat3-438B-A24B-Free"},
	},
	"Xing4.0-29B-A4B": {
		Aliases: []string{"Xing4.0-29B-A4B-Free"},
	},
	"Xing4.1-Preview": {
		Aliases: []string{"Xing4.1-Preview-Free"},
	},
}

var (
	catalogFamiliesMu       sync.RWMutex
	catalogFamiliesOverride map[string]CatalogFamily
)

func parseCatalogFamiliesJSON(raw string) (map[string]CatalogFamily, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" || trimmed == "{}" {
		return nil, nil
	}
	var parsed map[string]CatalogFamily
	if err := common.UnmarshalJsonStr(trimmed, &parsed); err != nil {
		return nil, fmt.Errorf("invalid %s JSON: %w", CatalogFamiliesOptionKey, err)
	}
	cleaned := make(map[string]CatalogFamily, len(parsed))
	for rawKey, fam := range parsed {
		canonical := strings.TrimSpace(rawKey)
		if canonical == "" {
			return nil, fmt.Errorf("%s contains an empty canonical model ID", CatalogFamiliesOptionKey)
		}
		label := strings.TrimSpace(fam.Label)
		seen := make(map[string]bool, len(fam.Aliases))
		aliases := make([]string, 0, len(fam.Aliases))
		for _, rawAlias := range fam.Aliases {
			alias := strings.TrimSpace(rawAlias)
			if alias == "" {
				continue
			}
			if alias == canonical {
				return nil, fmt.Errorf("%s: model %q cannot list itself as an alias", CatalogFamiliesOptionKey, canonical)
			}
			if !seen[alias] {
				seen[alias] = true
				aliases = append(aliases, alias)
			}
		}
		cleaned[canonical] = CatalogFamily{Label: label, Aliases: aliases}
	}
	merged := mergeCatalogFamilies(cleaned)
	aliasOwners := make(map[string]string)
	keys := make([]string, 0, len(merged))
	for k := range merged {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for _, canonical := range keys {
		for _, alias := range merged[canonical].Aliases {
			if prev, exists := aliasOwners[alias]; exists {
				return nil, fmt.Errorf("%s: alias %q is assigned to both %q and %q", CatalogFamiliesOptionKey, alias, prev, canonical)
			}
			aliasOwners[alias] = canonical
		}
	}
	return cleaned, nil
}

func mergeCatalogFamilies(overrides map[string]CatalogFamily) map[string]CatalogFamily {
	out := make(map[string]CatalogFamily, len(defaultCatalogFamilies)+len(overrides))
	for k, v := range defaultCatalogFamilies {
		out[k] = CatalogFamily{Label: v.Label, Aliases: slices.Clone(v.Aliases)}
	}
	for k, v := range overrides {
		if v.Label == "" && len(v.Aliases) == 0 {
			delete(out, k)
			continue
		}
		out[k] = CatalogFamily{Label: v.Label, Aliases: slices.Clone(v.Aliases)}
	}
	return out
}

func ValidateCatalogFamiliesJSON(raw string) error {
	_, err := parseCatalogFamiliesJSON(raw)
	return err
}

func UpdateCatalogFamiliesByJSONString(raw string) error {
	parsed, err := parseCatalogFamiliesJSON(raw)
	if err != nil {
		return err
	}
	catalogFamiliesMu.Lock()
	catalogFamiliesOverride = parsed
	catalogFamiliesMu.Unlock()
	return nil
}

func GetCatalogFamiliesCopy() map[string]CatalogFamily {
	catalogFamiliesMu.RLock()
	overrides := catalogFamiliesOverride
	catalogFamiliesMu.RUnlock()
	return mergeCatalogFamilies(overrides)
}

func CatalogFamilies2JSONString() string {
	b, err := common.Marshal(GetCatalogFamiliesCopy())
	if err != nil {
		return "{}"
	}
	return string(b)
}

// CatalogModel identifies one selectable model and the legacy IDs accepted by this key.
type CatalogModel struct {
	ID               string   `json:"id"`
	DisplayName      string   `json:"displayName,omitempty"`
	CompatibilityIDs []string `json:"compatibilityIds,omitempty"`
}

// Both catalogs use the same projection. A key restricted to an alias sees
// that ID standalone, as does an operator editing an alias-specific policy.
func catalogAliases(families map[string]CatalogFamily, available func(string) bool, exactNames []string) (map[string][]string, map[string]string) {
	grouped := make(map[string][]string)
	owners := make(map[string]string)
	for canonical, family := range families {
		if !available(canonical) {
			continue
		}
		for _, alias := range family.Aliases {
			if available(alias) && !slices.Contains(exactNames, alias) {
				grouped[canonical] = append(grouped[canonical], alias)
				owners[alias] = canonical
			}
		}
	}
	return grouped, owners
}

func ManagedCatalogModels(names []string) ([]CatalogModel, error) {
	families := GetCatalogFamiliesCopy()
	available := make(map[string]bool, len(names))
	for _, name := range names {
		available[name] = true
	}
	var candidates []string
	for canonical, family := range families {
		if available[canonical] {
			candidates = append(candidates, family.Aliases...)
		}
	}
	var overrides []string
	if len(candidates) > 0 {
		err := DB.Model(&Model{}).Where("name_rule = ? AND model_name IN ?", NameRuleExact, candidates).Pluck("model_name", &overrides).Error
		if err != nil {
			return nil, err
		}
	}
	grouped, owners := catalogAliases(families, func(id string) bool { return available[id] }, overrides)
	rows := make([]CatalogModel, 0, len(available)-len(owners))
	for id := range available {
		if owners[id] == "" {
			rows = append(rows, CatalogModel{ID: id, DisplayName: families[id].Label, CompatibilityIDs: grouped[id]})
		}
	}
	sort.Slice(rows, func(i, j int) bool { return rows[i].ID < rows[j].ID })
	return rows, nil
}

// SearchModelsWithChannels augments metadata with concrete configured names.
// Synthetic rows never persist and never affect the public pricing catalog.
func SearchModelsWithChannels(keyword, vendor, status, syncOfficial string, offset, limit int) ([]*Model, int64, error) {
	families := GetCatalogFamiliesCopy()
	configured, err := GetConfiguredModelChannels()
	if err != nil {
		return nil, 0, err
	}
	var exactNames []string
	if err := DB.Model(&Model{}).Where("name_rule = ?", NameRuleExact).Pluck("model_name", &exactNames).Error; err != nil {
		return nil, 0, err
	}

	// A compatibility ID with its own metadata must remain editable. Fold
	// channel-only names only while the canonical route is configured.
	grouped, owners := catalogAliases(families, func(id string) bool { return len(configured[id]) > 0 }, exactNames)
	for _, name := range exactNames {
		delete(configured, name)
	}
	for alias := range owners {
		delete(configured, alias)
	}
	term := strings.ToLower(keyword)
	var extraNames []string
	if term != "" {
		for id, family := range families {
			if strings.Contains(strings.ToLower(family.Label), term) {
				name := id
				if canonical := owners[id]; canonical != "" {
					name = canonical
				}
				extraNames = append(extraNames, name)
			}
		}
		for alias, canonical := range owners {
			if strings.Contains(strings.ToLower(alias), term) {
				extraNames = append(extraNames, canonical)
			}
		}
	}
	records, _, err := searchModels(keyword, vendor, status, syncOfficial, 0, -1, extraNames)
	if err != nil {
		return nil, 0, err
	}
	_, filterStatus := parseModelStatusFilter(status)
	_, filterSync := parseModelSyncFilter(syncOfficial)
	if !filterStatus && !filterSync && (vendor == "" || vendor == "0") {
		names := make([]string, 0, len(configured))
		for name := range configured {
			if strings.Contains(strings.ToLower(name), term) || slices.Contains(extraNames, name) {
				names = append(names, name)
			}
		}
		sort.Strings(names)
		for _, name := range names {
			records = append(records, &Model{ModelName: name, NameRule: NameRuleExact})
		}
	}
	for _, row := range records {
		if row.NameRule == NameRuleExact {
			row.DisplayName = families[row.ModelName].Label
			row.CompatibilityIDs = grouped[row.ModelName]
		}
	}
	total := len(records)
	if offset < 0 {
		offset = 0
	}
	if offset >= total {
		return []*Model{}, int64(total), nil
	}
	end := total
	if limit >= 0 && limit < total-offset {
		end = offset + limit
	}
	return records[offset:end], int64(total), nil
}

func (mi *Model) Insert() error {
	return metadataTransaction(func(tx *gorm.DB) error {
		if err := validateModelVendor(tx, mi.VendorID); err != nil {
			return err
		}
		now := common.GetTimestamp()
		mi.CreatedTime, mi.UpdatedTime = now, now
		status, syncOfficial := mi.Status, mi.SyncOfficial
		if err := tx.Create(mi).Error; err != nil {
			return err
		}
		mi.Status, mi.SyncOfficial = status, syncOfficial
		return tx.Model(&Model{}).Where("id = ?", mi.Id).Updates(map[string]any{"status": status, "sync_official": syncOfficial}).Error
	})
}

func IsModelNameDuplicated(id int, name string) (bool, error) {
	if name == "" {
		return false, nil
	}
	var cnt int64
	err := DB.Model(&Model{}).Where("model_name = ? AND id <> ?", name, id).Count(&cnt).Error
	return cnt > 0, err
}

func (mi *Model) Update() error {
	return metadataTransaction(func(tx *gorm.DB) error {
		if err := validateModelVendor(tx, mi.VendorID); err != nil {
			return err
		}
		mi.UpdatedTime = common.GetTimestamp()
		return tx.Model(&Model{}).Where("id = ?", mi.Id).
			Select("model_name", "description", "icon", "tags", "vendor_id", "endpoints", "status", "sync_official", "name_rule", "updated_time").Updates(mi).Error
	})
}

func (mi *Model) Delete() error {
	_, err := DeleteModelMetadata([]int{mi.Id}, false, false)
	return err
}

type ModelDeleteResult struct {
	DeletedCount    int `json:"deleted_count"`
	UpdatedChannels int `json:"updated_channels"`
}

// DeleteModelMetadata optionally removes exact model names from every channel.
// Channel removal requires exact-match metadata records. Pricing removal
// clears the selected names without expanding metadata matching rules.
func DeleteModelMetadata(ids []int, removeFromChannels, removePricing bool) (ModelDeleteResult, error) {
	result := ModelDeleteResult{}
	if len(ids) == 0 || len(ids) > 1000 {
		return result, errors.New("select between 1 and 1000 models")
	}
	selected := make(map[int]struct{}, len(ids))
	for _, id := range ids {
		if id <= 0 {
			return result, errors.New("invalid model ID")
		}
		selected[id] = struct{}{}
	}
	modelIDs := make([]int, 0, len(selected))
	for id := range selected {
		modelIDs = append(modelIDs, id)
	}
	sort.Ints(modelIDs)
	names := make(map[string]struct{}, len(modelIDs))
	deleteRecords := func(tx *gorm.DB) error {
		var records []Model
		if err := lockForUpdate(tx).Where("id IN ?", modelIDs).Order("id").Find(&records).Error; err != nil {
			return err
		}
		if len(records) != len(modelIDs) {
			return errors.New("selected models changed; reload before deleting")
		}
		for _, record := range records {
			if removeFromChannels && record.NameRule != NameRuleExact {
				return errors.New("only exact-match models can be removed from channels")
			}
			names[record.ModelName] = struct{}{}
		}
		if removeFromChannels {
			var channels []Channel
			// Read only routing fields. Lock channels in a consistent order, then
			// update models and abilities in the same transaction as metadata.
			if err := lockForUpdate(tx).Select("id", "models", "status", "group", "priority", "weight", "tag").Order("id").Find(&channels).Error; err != nil {
				return err
			}
			for _, channel := range channels {
				models := channel.GetModels()
				remaining := make([]string, 0, len(models))
				for _, name := range models {
					if _, remove := names[strings.TrimSpace(name)]; !remove {
						remaining = append(remaining, name)
					}
				}
				if len(remaining) == len(models) {
					continue
				}
				channel.Models = strings.Join(remaining, ",")
				if err := tx.Model(&Channel{}).Where("id = ?", channel.Id).Update("models", channel.Models).Error; err != nil {
					return err
				}
				if err := channel.UpdateAbilities(tx); err != nil {
					return err
				}
				result.UpdatedChannels++
			}
		}
		if err := tx.Where("id IN ?", modelIDs).Delete(&Model{}).Error; err != nil {
			return err
		}
		result.DeletedCount = len(records)
		return nil
	}
	var err error
	if removePricing {
		// Use the pricing mutation path so both option persistence and runtime
		// publication stay serialized with ordinary pricing saves. All database
		// writes share one transaction; runtime prices publish only after commit.
		metadataMutationMu.Lock()
		defer metadataMutationMu.Unlock()
		err = mutateModelPricingOptions(func(tx *gorm.DB, values map[string]map[string]any) error {
			if err := lockMetadataMutation(tx); err != nil {
				return err
			}
			if err := deleteRecords(tx); err != nil {
				return err
			}
			for _, entries := range values {
				for name := range names {
					delete(entries, name)
				}
			}
			return nil
		})
	} else {
		err = metadataTransaction(deleteRecords)
	}
	if err != nil {
		return ModelDeleteResult{}, err
	}
	if removePricing {
		// The other path bumps in metadataTransaction.
		BumpSyncTopic(SyncTopicModels)
	}
	if result.UpdatedChannels > 0 {
		InitChannelCache()
		BumpSyncTopic(SyncTopicChannels)
	}
	RefreshPricing()
	return result, nil
}

func GetVendorModelCounts() (map[int64]int64, error) {
	var stats []struct {
		VendorID int64
		Count    int64
	}
	if err := DB.Model(&Model{}).
		Select("vendor_id as vendor_id, count(*) as count").
		Group("vendor_id").
		Scan(&stats).Error; err != nil {
		return nil, err
	}
	m := make(map[int64]int64, len(stats))
	for _, s := range stats {
		m[s.VendorID] = s.Count
	}
	return m, nil
}

func GetAllModels(offset int, limit int) ([]*Model, error) {
	models, _, err := SearchModels("", "", "", "", offset, limit)
	return models, err
}

// ModelConnection describes an enabled route independently of catalog visibility or price.
type ModelConnection struct {
	AbilityWithChannel
	ChannelName string `json:"channel_name"`
}

func GetModelConnections() ([]ModelConnection, error) {
	var connections []ModelConnection
	err := DB.Table("abilities").
		Select("abilities.*, channels.type as channel_type, channels.name as channel_name").
		Joins("JOIN channels ON abilities.channel_id = channels.id").
		Where("abilities.enabled = ? AND channels.status = ?", true, common.ChannelStatusEnabled).
		Order("abilities.model, abilities.channel_id").
		Scan(&connections).Error
	return connections, err
}

func normalizeLookupValues(values []string) []string {
	seen := make(map[string]struct{}, len(values))
	normalized := make([]string, 0, len(values))
	for _, value := range values {
		value = strings.TrimSpace(value)
		if value == "" {
			continue
		}
		if _, ok := seen[value]; ok {
			continue
		}
		seen[value] = struct{}{}
		normalized = append(normalized, value)
	}
	return normalized
}

func GetPreferredModelOwnerChannelTypes(modelNames []string, groups []string) (map[string]int, error) {
	result := make(map[string]int)
	modelNames = normalizeLookupValues(modelNames)
	if len(modelNames) == 0 {
		return result, nil
	}

	type row struct {
		Model       string
		ChannelType int
	}
	var rows []row

	query := DB.Table("abilities").
		Select("abilities.model as model, channels.type as channel_type").
		Joins("JOIN channels ON abilities.channel_id = channels.id").
		Where("abilities.model IN ? AND abilities.enabled = ? AND channels.status = ?", modelNames, true, common.ChannelStatusEnabled).
		Order("COALESCE(abilities.priority, 0) DESC").
		Order("abilities.weight DESC").
		Order("abilities.channel_id ASC")

	groups = normalizeLookupValues(groups)
	if len(groups) > 0 {
		query = query.Where("abilities."+commonGroupCol+" IN ?", groups)
	}

	if err := query.Scan(&rows).Error; err != nil {
		return nil, err
	}

	for _, r := range rows {
		if _, ok := result[r.Model]; ok {
			continue
		}
		result[r.Model] = r.ChannelType
	}
	return result, nil
}

func SearchModels(keyword string, vendor string, status string, syncOfficial string, offset int, limit int) ([]*Model, int64, error) {
	return searchModels(keyword, vendor, status, syncOfficial, offset, limit, nil)
}

func searchModels(keyword, vendor, status, syncOfficial string, offset, limit int, extraNames []string) ([]*Model, int64, error) {
	var models []*Model
	db := DB.Model(&Model{})
	if keyword != "" {
		like := "%" + keyword + "%"
		match := DB.Where("model_name LIKE ? OR description LIKE ? OR tags LIKE ?", like, like, like)
		if len(extraNames) > 0 {
			match = match.Or("name_rule = ? AND model_name IN ?", NameRuleExact, extraNames)
		}
		db = db.Where(match)
	}
	if vendor != "" {
		if vid, err := strconv.Atoi(vendor); err == nil {
			db = db.Where("models.vendor_id = ?", vid)
		} else {
			db = db.Joins("JOIN vendors ON vendors.id = models.vendor_id").Where("vendors.name LIKE ?", "%"+vendor+"%")
		}
	}
	if statusValue, ok := parseModelStatusFilter(status); ok {
		db = db.Where("models.status = ?", statusValue)
	}
	if syncValue, ok := parseModelSyncFilter(syncOfficial); ok {
		db = db.Where("models.sync_official = ?", syncValue)
	}
	var total int64
	if err := db.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	if err := db.Order("models.id DESC").Offset(offset).Limit(limit).Find(&models).Error; err != nil {
		return nil, 0, err
	}
	return models, total, nil
}

// parseModelStatusFilter maps UI/API status values to the models.status column.
// Returns ok=false when no status filter should be applied.
func parseModelStatusFilter(status string) (value int, ok bool) {
	switch strings.ToLower(strings.TrimSpace(status)) {
	case "", "all":
		return 0, false
	case "enabled", "1":
		return 1, true
	case "disabled", "0":
		return 0, true
	default:
		n, err := strconv.Atoi(status)
		if err != nil {
			return 0, false
		}
		return n, true
	}
}

// parseModelSyncFilter maps UI/API sync values to the models.sync_official column.
// Returns ok=false when no sync filter should be applied.
func parseModelSyncFilter(syncOfficial string) (value int, ok bool) {
	switch strings.ToLower(strings.TrimSpace(syncOfficial)) {
	case "", "all":
		return 0, false
	case "yes", "1":
		return 1, true
	case "no", "0":
		return 0, true
	default:
		n, err := strconv.Atoi(syncOfficial)
		if err != nil {
			return 0, false
		}
		return n, true
	}
}
