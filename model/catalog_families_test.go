package model

import (
	"testing"

	"github.com/stretchr/testify/require"
)

func TestCatalogFamiliesOptionHotReload(t *testing.T) {
	t.Cleanup(func() {
		require.NoError(t, UpdateCatalogFamiliesByJSONString(""))
	})

	// Defaults are present when no override is configured.
	require.NoError(t, UpdateCatalogFamiliesByJSONString(""))
	base := GetCatalogFamiliesCopy()
	require.Equal(t, "DeepSeek V4.1 Flash", base["deepseek-flash"].Label)
	require.Contains(t, base["deepseek-flash"].Aliases, "deepseek-v4.1-flash-1214")
	require.Equal(t, "Kimi K3.1 Pro", base["kimi-k3.1-pro"].Label)

	// Operator adds a brand-new future snapshot alias without touching code.
	raw := `{
		"deepseek-flash": {
			"label": "DeepSeek V4.1 Flash",
			"aliases": ["deepseek-v4.1-flash-0301", "deepseek-v4-1-flash-270301", "deepseek-v4.1-flash-1214"]
		},
		"custom-canonical": {
			"label": "Custom Canonical",
			"aliases": ["custom-snapshot-270301"]
		}
	}`
	require.NoError(t, UpdateCatalogFamiliesByJSONString(raw))
	updated := GetCatalogFamiliesCopy()
	require.Equal(t, []string{"deepseek-v4.1-flash-0301", "deepseek-v4-1-flash-270301", "deepseek-v4.1-flash-1214"}, updated["deepseek-flash"].Aliases)
	require.Equal(t, "Custom Canonical", updated["custom-canonical"].Label)
	// Untouched defaults remain intact.
	require.Equal(t, "Kimi K3.1 Pro", updated["kimi-k3.1-pro"].Label)

	// Validation rejects malformed JSON, self-alias, and cross-family conflicts.
	require.Error(t, ValidateCatalogFamiliesJSON("{not-json"))
	require.Error(t, ValidateCatalogFamiliesJSON(`{"deepseek-flash":{"label":"Flash","aliases":["deepseek-flash"]}}`))
	require.Error(t, ValidateCatalogFamiliesJSON(`{"other-model":{"label":"Other","aliases":["qwen3.8-max-0902"]}}`))
	require.Error(t, ValidateCatalogFamiliesJSON(`{"":{"label":"Empty"}}`))

	// Empty / {} resets cleanly back to built-in defaults.
	require.NoError(t, UpdateCatalogFamiliesByJSONString("{}"))
	reset := GetCatalogFamiliesCopy()
	require.NotContains(t, reset, "custom-canonical")
	require.Contains(t, reset["deepseek-flash"].Aliases, "deepseek-v4.1-flash-1214")
	require.Contains(t, reset["deepseek-flash"].Aliases, "DeepSeek-V4.1-Flash-1214")
	require.Contains(t, reset["deepseek-v4-pro"].Aliases, "DeepSeek-V4-Pro-0813")
	require.Contains(t, reset["glm-5.3-flash"].Aliases, "GLM-5.3-Flash")
	require.Contains(t, reset["kimi-k3.2-flash"].Aliases, "k3.2-flash")
	require.Contains(t, reset["qwen3.8-max"].Aliases, "Qwen3.8-Max")
}

func TestDefaultCatalogFamiliesConsolidateMultiChannelVariants(t *testing.T) {
	t.Cleanup(func() {
		require.NoError(t, UpdateCatalogFamiliesByJSONString(""))
	})
	require.NoError(t, UpdateCatalogFamiliesByJSONString(""))

	// Built-in defaults must pass their own JSON round-trip validation without conflicts.
	require.NoError(t, ValidateCatalogFamiliesJSON(CatalogFamilies2JSONString()))

	families := GetCatalogFamiliesCopy()
	allNames := []string{
		"deepseek-flash", "DeepSeek-V4.1-Flash", "DeepSeek-V4.1-Flash-1017", "DeepSeek-V4.1-Flash-1214",
		"DeepSeek-V4-Flash", "DeepSeek-V4-Flash-0731", "DeepSeek-V4-Flash-A",
		"deepseek-v4-pro", "DeepSeek-V4-Pro", "DeepSeek-V4-Pro-0813", "DeepSeek-V4-Pro-0817", "DeepSeek-V4-Pro-A",
		"glm-5", "GLM-5-Pro", "GLM-5.1", "GLM-5.1-A", "glm-5.3", "GLM-5.3", "glm-5.3-flash", "GLM-5.3-Flash",
		"kimi-k2.5", "Kimi-K2.5-A", "kimi-k2.7-code", "Kimi-K2.7-Code-A", "k3", "Kimi-K3", "Kimi-K3-A",
		"kimi-k3.1-pro", "Kimi-K3.1-Pro", "kimi-k3.2-flash", "k3.2-flash",
		"MiniMax-M2.5", "MiniMax-M2.5-A",
		"qwen3.6-plus", "Qwen3.6-Plus-A", "qwen3.7-plus", "Qwen3.7-Plus-A", "qwen3.8-max", "Qwen3.8-Max",
		"text-embedding-v4", "Text-Embedding-V4-A", "gte-rerank-v2", "GTE-Rerank-V2-A",
		"TeleChat3-438B-A24B", "TeleChat3-438B-A24B-Free", "Xing4.0-29B-A4B", "Xing4.0-29B-A4B-Free",
		"Xing4.1-Preview", "Xing4.1-Preview-Free",
	}
	avail := make(map[string]bool, len(allNames))
	for _, n := range allNames {
		avail[n] = true
	}
	grouped, owners := catalogAliases(families, func(id string) bool { return avail[id] }, nil)
	require.ElementsMatch(t, []string{"DeepSeek-V4.1-Flash", "DeepSeek-V4.1-Flash-1214", "DeepSeek-V4.1-Flash-1017"}, grouped["deepseek-flash"])
	require.ElementsMatch(t, []string{"DeepSeek-V4-Flash-0731", "DeepSeek-V4-Flash-A"}, grouped["DeepSeek-V4-Flash"])
	require.ElementsMatch(t, []string{"DeepSeek-V4-Pro", "DeepSeek-V4-Pro-0813", "DeepSeek-V4-Pro-0817", "DeepSeek-V4-Pro-A"}, grouped["deepseek-v4-pro"])
	require.Equal(t, []string{"k3.2-flash"}, grouped["kimi-k3.2-flash"])
	require.Equal(t, "glm-5.3", owners["GLM-5.3"])
	require.Equal(t, "glm-5.3-flash", owners["GLM-5.3-Flash"])
	require.Equal(t, "k3", owners["Kimi-K3"])
	require.Equal(t, "k3", owners["Kimi-K3-A"])
	require.Equal(t, "kimi-k3.1-pro", owners["Kimi-K3.1-Pro"])
	require.Equal(t, "qwen3.8-max", owners["Qwen3.8-Max"])
	require.Equal(t, "MiniMax-M2.5", owners["MiniMax-M2.5-A"])
	require.Equal(t, "text-embedding-v4", owners["Text-Embedding-V4-A"])
	require.Equal(t, "gte-rerank-v2", owners["GTE-Rerank-V2-A"])
	require.Equal(t, "Xing4.1-Preview", owners["Xing4.1-Preview-Free"])
	// 49 raw channel names fold cleanly into 21 canonical entries.
	require.Equal(t, 21, len(allNames)-len(owners))
}
