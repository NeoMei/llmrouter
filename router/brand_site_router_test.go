package router

import (
	"io/fs"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestBrandSitePublicRoutesAndOperatorFallback(t *testing.T) {
	gin.SetMode(gin.TestMode)
	engine := gin.New()

	siteFS := os.DirFS("../brand-site")
	spaShell := []byte("<!doctype html><html><body><div id=\"root\">operator-spa</div></body></html>")

	SetWebRouter(engine, WebAssets{
		IndexPage: spaShell,
		BrandSite: siteFS,
	}, func(c *gin.Context) {})

	doReq := func(method, target string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, target, nil)
		rec := httptest.NewRecorder()
		engine.ServeHTTP(rec, req)
		return rec
	}

	// 1. Bilingual public homepages & in-page one-stop key issuance trigger
	zhHome := doReq(http.MethodGet, "/")
	require.Equal(t, http.StatusOK, zhHome.Code)
	assert.Contains(t, zhHome.Header().Get("Content-Type"), "text/html")
	assert.Contains(t, zhHome.Body.String(), "万流 LLMRouter")
	assert.Contains(t, zhHome.Body.String(), "多种模型源流")
	assert.Contains(t, zhHome.Body.String(), "data-wanliu-action=\"issue-key\"")
	assert.Contains(t, zhHome.Body.String(), "/unihub-console.js")
	assert.NotContains(t, zhHome.Body.String(), "unihub.quukk.com/handoff")

	headHome := doReq(http.MethodHead, "/")
	require.Equal(t, http.StatusOK, headHome.Code)
	assert.Empty(t, headHome.Body.String())

	enHome := doReq(http.MethodGet, "/en/")
	require.Equal(t, http.StatusOK, enHome.Code)
	assert.Contains(t, enHome.Body.String(), "Many model streams")
	assert.Contains(t, enHome.Body.String(), "data-wanliu-action=\"issue-key\"")
	assert.NotContains(t, enHome.Body.String(), "unihub.quukk.com/handoff")

	enRedirect := doReq(http.MethodGet, "/en?ref=PARTNER88")
	require.Equal(t, http.StatusMovedPermanently, enRedirect.Code)
	assert.Equal(t, "/en/?ref=PARTNER88", enRedirect.Header().Get("Location"))

	// 2. Bilingual docs & one-stop developer console
	zhDocs := doReq(http.MethodGet, "/docs")
	require.Equal(t, http.StatusOK, zhDocs.Code)
	assert.Contains(t, zhDocs.Body.String(), "万流 LLMRouter 开发接入文档")
	assert.Contains(t, zhDocs.Body.String(), "PaddleOCR-VL-1.8")

	zhDocsSlash := doReq(http.MethodGet, "/docs/")
	require.Equal(t, http.StatusOK, zhDocsSlash.Code)

	enDocs := doReq(http.MethodGet, "/en/docs/")
	require.Equal(t, http.StatusOK, enDocs.Code)
	assert.Contains(t, enDocs.Body.String(), "Wanliu LLMRouter Developer Documentation")

	for _, consoleRoute := range []string{"/console", "/console/", "/en/console/"} {
		rec := doReq(http.MethodGet, consoleRoute)
		require.Equal(t, http.StatusOK, rec.Code, "expected 200 for %s", consoleRoute)
		assert.Contains(t, rec.Body.String(), "wanliu-console-app")
	}

	consoleScript := doReq(http.MethodGet, "/unihub-console.js")
	require.Equal(t, http.StatusOK, consoleScript.Code)
	assert.Contains(t, consoleScript.Header().Get("Content-Type"), "javascript")
	assert.Contains(t, consoleScript.Body.String(), "b4e9c210-6f3a-4d8e-9a12-7c5f80e319ab")
	assert.Contains(t, consoleScript.Body.String(), "/api/unihub")

	// 3. Brand guides, console styles & agent icons
	for _, assetPath := range []string{
		"/site.css",
		"/console.css",
		"/unihub-console.js",
		"/favicon.svg",
		"/robots.txt",
		"/sitemap.xml",
		"/brand/",
		"/en/brand/",
		"/brand/llmrouter-logo-cn-color.svg",
		"/brand/llmrouter-logo-color.svg",
		"/brand/llmrouter-symbol-color.svg",
		"/brand/agents/superwagie.png",
		"/brand/agents/workbuddy.svg",
		"/brand/agents/zcode.png",
		"/brand/agents/qwenwork.png",
		"/brand/agents/doubao-work.png",
	} {
		rec := doReq(http.MethodGet, assetPath)
		require.Equal(t, http.StatusOK, rec.Code, "expected 200 for %s", assetPath)
		assert.NotEmpty(t, rec.Body.Bytes(), "expected non-empty body for %s", assetPath)
	}

	// 4. Enforce zero external UniHub /handoff jumps anywhere in brand-site HTML/JS
	err := fs.WalkDir(siteFS, ".", func(relPath string, d fs.DirEntry, walkErr error) error {
		require.NoError(t, walkErr)
		if d.IsDir() {
			return nil
		}
		if strings.HasSuffix(relPath, ".html") || strings.HasSuffix(relPath, ".js") {
			raw, readErr := fs.ReadFile(siteFS, relPath)
			require.NoError(t, readErr)
			text := string(raw)
			assert.NotContains(t, text, "unihub.quukk.com/handoff", "unexpected cross-site handoff jump in %s", relPath)
			assert.NotContains(t, text, "data-unihub-handoff", "unexpected handoff attribute in %s", relPath)
		}
		return nil
	})
	require.NoError(t, err)

	legacyBrand := doReq(http.MethodGet, "/brand.html")
	require.Equal(t, http.StatusMovedPermanently, legacyBrand.Code)
	assert.Equal(t, "/brand/", legacyBrand.Header().Get("Location"))

	// 5. Operator React SPA routes remain untouched
	for _, spaRoute := range []string{"/dashboard", "/channel", "/sign-in"} {
		rec := doReq(http.MethodGet, spaRoute)
		require.Equal(t, http.StatusOK, rec.Code, "expected SPA shell for %s", spaRoute)
		assert.Contains(t, rec.Body.String(), "operator-spa")
	}
}
