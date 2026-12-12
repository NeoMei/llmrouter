package router

import (
	"net/http"
	"net/http/httptest"
	"os"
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

	// 1. Bilingual public homepages
	zhHome := doReq(http.MethodGet, "/")
	require.Equal(t, http.StatusOK, zhHome.Code)
	assert.Contains(t, zhHome.Header().Get("Content-Type"), "text/html")
	assert.Contains(t, zhHome.Body.String(), "万流 LLMRouter")
	assert.Contains(t, zhHome.Body.String(), "多种模型源流")
	assert.Contains(t, zhHome.Body.String(), "b4e9c210-6f3a-4d8e-9a12-7c5f80e319ab")

	headHome := doReq(http.MethodHead, "/")
	require.Equal(t, http.StatusOK, headHome.Code)
	assert.Empty(t, headHome.Body.String())

	enHome := doReq(http.MethodGet, "/en/")
	require.Equal(t, http.StatusOK, enHome.Code)
	assert.Contains(t, enHome.Body.String(), "Many model streams")

	enRedirect := doReq(http.MethodGet, "/en?ref=PARTNER88")
	require.Equal(t, http.StatusMovedPermanently, enRedirect.Code)
	assert.Equal(t, "/en/?ref=PARTNER88", enRedirect.Header().Get("Location"))

	// 2. Bilingual docs (both /docs and /docs/ serve 200 OK to preserve UniHub redirect_uri)
	zhDocs := doReq(http.MethodGet, "/docs")
	require.Equal(t, http.StatusOK, zhDocs.Code)
	assert.Contains(t, zhDocs.Body.String(), "万流 LLMRouter 开发接入文档")
	assert.Contains(t, zhDocs.Body.String(), "PaddleOCR-VL-1.8")

	zhDocsSlash := doReq(http.MethodGet, "/docs/")
	require.Equal(t, http.StatusOK, zhDocsSlash.Code)

	enDocs := doReq(http.MethodGet, "/en/docs/")
	require.Equal(t, http.StatusOK, enDocs.Code)
	assert.Contains(t, enDocs.Body.String(), "Wanliu LLMRouter Developer Documentation")

	// 3. Brand guides & previously 404ing agent icons
	for _, assetPath := range []string{
		"/site.css",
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

	legacyBrand := doReq(http.MethodGet, "/brand.html")
	require.Equal(t, http.StatusMovedPermanently, legacyBrand.Code)
	assert.Equal(t, "/brand/", legacyBrand.Header().Get("Location"))

	// 4. Operator React SPA routes remain untouched
	for _, spaRoute := range []string{"/dashboard", "/channel", "/sign-in"} {
		rec := doReq(http.MethodGet, spaRoute)
		require.Equal(t, http.StatusOK, rec.Code, "expected SPA shell for %s", spaRoute)
		assert.Contains(t, rec.Body.String(), "operator-spa")
	}
}
