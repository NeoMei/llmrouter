package main

import (
	"embed"
	"io/fs"
)

//go:embed brand-site
var rawBrandSiteFS embed.FS

// BrandSiteFS returns the embedded bilingual public website, docs, and brand assets.
func BrandSiteFS() fs.FS {
	sub, err := fs.Sub(rawBrandSiteFS, "brand-site")
	if err != nil {
		panic(err)
	}
	return sub
}
