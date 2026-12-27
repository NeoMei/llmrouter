package router

import (
	"io/fs"
	"mime"
	"net/http"
	"path"
	"strings"

	"github.com/gin-gonic/gin"
)

func brandSiteContentType(rel string) string {
	ext := strings.ToLower(path.Ext(rel))
	switch ext {
	case ".html":
		return "text/html; charset=utf-8"
	case ".css":
		return "text/css; charset=utf-8"
	case ".js", ".mjs":
		return "application/javascript; charset=utf-8"
	case ".svg":
		return "image/svg+xml"
	case ".xml":
		return "application/xml; charset=utf-8"
	case ".md":
		return "text/markdown; charset=utf-8"
	case ".txt":
		if rel == "llms.txt" || rel == "llms-full.txt" {
			return "text/markdown; charset=utf-8"
		}
		return "text/plain; charset=utf-8"
	case ".png":
		return "image/png"
	case ".json":
		return "application/json; charset=utf-8"
	default:
		if ct := mime.TypeByExtension(ext); ct != "" {
			return ct
		}
		return "application/octet-stream"
	}
}

func brandWantsMarkdown(c *gin.Context) bool {
	return strings.Contains(strings.ToLower(c.GetHeader("Accept")), "text/markdown")
}

func serveBrandSiteFile(c *gin.Context, siteFS fs.FS, relPath string, cacheHeader string) bool {
	if siteFS == nil {
		return false
	}
	clean := strings.TrimPrefix(path.Clean("/"+relPath), "/")
	if clean == "" || strings.Contains(clean, "..") {
		return false
	}
	raw, err := fs.ReadFile(siteFS, clean)
	if err != nil {
		return false
	}
	c.Header("Vary", "Accept")
	if cacheHeader != "" {
		c.Header("Cache-Control", cacheHeader)
	}
	contentType := brandSiteContentType(clean)
	if c.Request.Method == http.MethodHead {
		c.Header("Content-Type", contentType)
		c.Status(http.StatusOK)
		return true
	}
	c.Data(http.StatusOK, contentType, raw)
	return true
}

func appendRawQuery(target string, rawQuery string) string {
	if rawQuery == "" {
		return target
	}
	return target + "?" + rawQuery
}

func serveBrandSiteSubtree(c *gin.Context, siteFS fs.FS, prefix string, rawSubpath string) {
	if strings.Contains(rawSubpath, "..") {
		c.Status(http.StatusNotFound)
		return
	}
	trimmed := strings.TrimPrefix(rawSubpath, "/")
	if trimmed == "" {
		if brandWantsMarkdown(c) && serveBrandSiteFile(c, siteFS, prefix+"/index.md", "public, max-age=300") {
			return
		}
		if serveBrandSiteFile(c, siteFS, prefix+"/index.html", "public, max-age=300") {
			return
		}
		c.Status(http.StatusNotFound)
		return
	}
	if trimmed == "index.html" || strings.HasSuffix(trimmed, "/index.html") {
		dir := strings.TrimSuffix(trimmed, "index.html")
		target := "/" + prefix + "/" + dir
		if prefix == "docs" && dir == "" {
			target = "/docs"
		}
		c.Redirect(http.StatusMovedPermanently, appendRawQuery(target, c.Request.URL.RawQuery))
		return
	}
	if path.Ext(trimmed) != "" {
		if serveBrandSiteFile(c, siteFS, prefix+"/"+trimmed, "public, max-age=3600") {
			return
		}
		c.Status(http.StatusNotFound)
		return
	}
	if !strings.HasSuffix(rawSubpath, "/") {
		if _, err := fs.Stat(siteFS, prefix+"/"+trimmed+"/index.html"); err == nil {
			target := "/" + prefix + "/" + trimmed + "/"
			c.Redirect(http.StatusMovedPermanently, appendRawQuery(target, c.Request.URL.RawQuery))
			return
		}
		c.Status(http.StatusNotFound)
		return
	}
	dirClean := strings.TrimSuffix(trimmed, "/")
	if brandWantsMarkdown(c) && serveBrandSiteFile(c, siteFS, prefix+"/"+dirClean+"/index.md", "public, max-age=300") {
		return
	}
	if serveBrandSiteFile(c, siteFS, prefix+"/"+dirClean+"/index.html", "public, max-age=300") {
		return
	}
	c.Status(http.StatusNotFound)
}

func registerBrandSiteRoutes(r *gin.Engine, siteFS fs.FS) {
	methods := []string{http.MethodGet, http.MethodHead}
	if siteFS == nil {
		for _, p := range []string{"/brand", "/brand/"} {
			r.Match(methods, p, func(c *gin.Context) {
				c.Header("Cache-Control", "no-cache")
				c.Redirect(http.StatusTemporaryRedirect, "/brand.html")
			})
		}
		return
	}

	r.Match(methods, "/", func(c *gin.Context) {
		if brandWantsMarkdown(c) && serveBrandSiteFile(c, siteFS, "index.md", "public, max-age=300") {
			return
		}
		if !serveBrandSiteFile(c, siteFS, "index.html", "public, max-age=300") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/index.md", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "index.md", "public, max-age=300") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/index.html", func(c *gin.Context) {
		c.Redirect(http.StatusMovedPermanently, appendRawQuery("/", c.Request.URL.RawQuery))
	})
	r.Match(methods, "/brand.html", func(c *gin.Context) {
		c.Redirect(http.StatusMovedPermanently, appendRawQuery("/brand/", c.Request.URL.RawQuery))
	})
	r.Match(methods, "/site.css", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "site.css", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/console.css", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "console.css", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/unihub-console.js", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "unihub-console.js", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/favicon.svg", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "favicon.svg", "public, max-age=86400") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/robots.txt", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "robots.txt", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/sitemap.xml", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "sitemap.xml", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/llms.txt", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "llms.txt", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/llms-full.txt", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "llms-full.txt", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/agent-manifest.json", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "agent-manifest.json", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/.well-known/llms.txt", func(c *gin.Context) {
		c.Redirect(http.StatusMovedPermanently, "/llms.txt")
	})
	r.Match(methods, "/.well-known/agent-manifest.json", func(c *gin.Context) {
		c.Redirect(http.StatusMovedPermanently, "/agent-manifest.json")
	})
	r.Match(methods, "/.well-known/agent.json", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, ".well-known/agent.json", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/api/public/models", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "api/public/models", "public, max-age=300") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/8f4b2c1d9e7a3b5ca1e2d3c4b5a69788.txt", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "8f4b2c1d9e7a3b5ca1e2d3c4b5a69788.txt", "public, max-age=3600") {
			c.Status(http.StatusNotFound)
		}
	})

	// /docs and /console serve 200 OK both with and without trailing slash to preserve query parameters.
	r.Match(methods, "/docs", func(c *gin.Context) {
		if brandWantsMarkdown(c) && serveBrandSiteFile(c, siteFS, "docs/index.md", "public, max-age=300") {
			return
		}
		if !serveBrandSiteFile(c, siteFS, "docs/index.html", "public, max-age=300") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/docs/*filepath", func(c *gin.Context) {
		serveBrandSiteSubtree(c, siteFS, "docs", c.Param("filepath"))
	})
	r.Match(methods, "/console", func(c *gin.Context) {
		if !serveBrandSiteFile(c, siteFS, "console/index.html", "no-cache") {
			c.Status(http.StatusNotFound)
		}
	})
	r.Match(methods, "/console/*filepath", func(c *gin.Context) {
		serveBrandSiteSubtree(c, siteFS, "console", c.Param("filepath"))
	})

	for _, section := range []string{"brand", "models", "en"} {
		sec := section
		r.Match(methods, "/"+sec, func(c *gin.Context) {
			c.Redirect(http.StatusMovedPermanently, appendRawQuery("/"+sec+"/", c.Request.URL.RawQuery))
		})
		r.Match(methods, "/"+sec+"/*filepath", func(c *gin.Context) {
			serveBrandSiteSubtree(c, siteFS, sec, c.Param("filepath"))
		})
	}
}
