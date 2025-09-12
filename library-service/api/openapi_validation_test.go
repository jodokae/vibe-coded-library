package api

import (
	"bytes"
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
	"github.com/getkin/kin-openapi/openapi3filter"
	"github.com/getkin/kin-openapi/routers"
	"github.com/getkin/kin-openapi/routers/legacy"

	"example.com/library-service/internal/httpserver"
	"example.com/library-service/internal/library"
)

func TestOpenAPISpecResponses(t *testing.T) {
	loader := &openapi3.Loader{IsExternalRefsAllowed: true}
	doc, err := loader.LoadFromFile("openapi.yaml")
	if err != nil { t.Fatalf("load spec: %v", err) }
	if err := doc.Validate(context.Background()); err != nil { t.Fatalf("validate spec: %v", err) }

	repo := library.NewMemoryBookRepository()
	h := httpserver.New(repo)
	ts := httptest.NewServer(h)
	defer ts.Close()

	ctx := context.Background()
	router, err := legacy.NewRouter(doc)
	if err != nil { t.Fatalf("router: %v", err) }

	// healthz
	validateGet(t, ctx, router, "http://localhost:8080", ts.URL, "/healthz")
	// hello
	validateGet(t, ctx, router, "http://localhost:8080", ts.URL, "/api/hello")
	// books list
	validateGet(t, ctx, router, "http://localhost:8080", ts.URL, "/api/books")
}

func validateGet(t *testing.T, ctx context.Context, router routers.Router, specServer string, liveServer string, path string) {
	t.Helper()
	// Request for routing/validation should match the spec server URL
	reqForRoute, _ := http.NewRequest(http.MethodGet, specServer+path, nil)
	route, pathParams, err := router.FindRoute(reqForRoute)
	if err != nil { t.Fatalf("find route: %v", err) }
	in := &openapi3filter.RequestValidationInput{Request: reqForRoute, PathParams: pathParams, Route: route}
	if err := openapi3filter.ValidateRequest(ctx, in); err != nil { t.Fatalf("request invalid: %v", err) }

	// Actual HTTP call goes to the live httptest server
	reqLive, _ := http.NewRequest(http.MethodGet, liveServer+path, nil)
	resp, err := http.DefaultClient.Do(reqLive)
	if err != nil { t.Fatalf("do: %v", err) }
	defer resp.Body.Close()
	bodyBytes, _ := io.ReadAll(resp.Body)
	rin := &openapi3filter.ResponseValidationInput{RequestValidationInput: in, Status: resp.StatusCode, Header: resp.Header, Options: &openapi3filter.Options{}}
	rin.SetBodyBytes(bodyBytes)
	if err := openapi3filter.ValidateResponse(ctx, rin); err != nil { t.Fatalf("response invalid: %v\nbody: %s", err, string(bodyBytes)) }
	// restore body in case of future reads
	resp.Body = io.NopCloser(bytes.NewReader(bodyBytes))
}
