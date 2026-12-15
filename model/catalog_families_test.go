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
}
