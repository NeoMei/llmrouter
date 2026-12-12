package router

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/constant"
	"github.com/QuantumNous/new-api/model"
	"github.com/QuantumNous/new-api/pkg/jsplugin"
	"github.com/QuantumNous/new-api/relay"
	"github.com/QuantumNous/new-api/service"
	"github.com/QuantumNous/new-api/setting/ratio_setting"
	"github.com/QuantumNous/new-api/setting/system_setting"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestPaddleOCRJobLifecycle(t *testing.T) {
	const ocrModel = "PaddleOCR-VL-1.8"
	const jobs = "/api/v2/ocr/jobs"
	const result = "{\"result\":{\"layoutParsingResults\":[{\"markdown\":{\"text\":\"Example page\"}}]}}\n"
	originalTLS, originalSecret := common.TLSInsecureSkipVerify, common.CryptoSecret
	common.TLSInsecureSkipVerify, common.CryptoSecret = true, "ocr-fixture-result-signing-key"
	originalFetch := *system_setting.GetFetchSetting()
	fetch := system_setting.GetFetchSetting()
	fetch.EnableSSRFProtection, fetch.AllowPrivateIp = true, true
	fetch.AllowedPorts = []string{"1-65535"}
	t.Cleanup(func() {
		common.TLSInsecureSkipVerify, common.CryptoSecret = originalTLS, originalSecret
		*system_setting.GetFetchSetting() = originalFetch
		service.InitHttpClient()
	})

	harness := newRelayHarness(t)
	prices := ratio_setting.ModelPrice2JSONString()
	require.NoError(t, ratio_setting.UpdateModelPriceByJSONString(`{"PaddleOCR-VL-1.8":0.01}`))
	t.Cleanup(func() { require.NoError(t, ratio_setting.UpdateModelPriceByJSONString(prices)) })
	var submissions atomic.Int32
	var refuse atomic.Bool
	upstream := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		switch r.URL.Path {
		case jobs:
			submissions.Add(1)
			assert.Equal(t, http.MethodPost, r.Method)
			assert.Equal(t, "Bearer paddle-fixture", r.Header.Get("Authorization"))
			if !assert.NoError(t, r.ParseMultipartForm(1<<20)) {
				http.Error(w, "invalid upload", http.StatusBadRequest)
				return
			}
			defer r.MultipartForm.RemoveAll()
			assert.Equal(t, ocrModel, r.FormValue("model"))
			assert.Equal(t, `{"useDocOrientationClassify":false}`, r.FormValue("optionalPayload"))
			file, _, err := r.FormFile("file")
			if assert.NoError(t, err) {
				data, err := io.ReadAll(file)
				assert.NoError(t, err)
				assert.Equal(t, "%PDF-1.4\nfixture", string(data))
				file.Close()
			}
			if refuse.Load() {
				w.WriteHeader(http.StatusBadGateway)
				fmt.Fprint(w, `{"code":502}`)
				return
			}
			fmt.Fprint(w, `{"code":0,"data":{"jobId":"private-job-id"}}`)
		case jobs + "/private-job-id":
			assert.Equal(t, http.MethodGet, r.Method)
			assert.Equal(t, "Bearer paddle-fixture", r.Header.Get("Authorization"))
			fmt.Fprintf(w, `{"code":0,"data":{"jobId":"private-job-id","state":"done","extractProgress":{"totalPages":1,"extractedPages":1},"resultUrl":{"jsonUrl":"https://%s/ocr-result?signature=private"}}}`, r.Host)
		case "/ocr-result":
			assert.Empty(t, r.Header.Get("Authorization"))
			w.Header().Set("Content-Type", "application/x-ndjson")
			fmt.Fprint(w, result)
		default:
			http.NotFound(w, r)
		}
	}))
	defer upstream.Close()

	channel := harness.pluginChannel("paddleocr", "paddle-fixture")
	channel.BaseURL, channel.Models = &upstream.URL, ocrModel
	harness.install(t, channel)
	plugin, exists := jsplugin.DefaultRegistry.Get("paddleocr")
	require.True(t, exists)
	outer, registry := newPluginRouterTest(t, []*jsplugin.LoadedPlugin{plugin}, productionPluginRouteHandlers)
	outer.NoRoute((&pluginRouteDispatcher{registry: registry}).dispatch)
	SetTaskRouter(outer)
	gateway := httptest.NewServer(outer)
	defer gateway.Close()
	originalAddress := system_setting.TaskPublicAddress
	system_setting.TaskPublicAddress = gateway.URL
	t.Cleanup(func() { system_setting.TaskPublicAddress = originalAddress })

	request := func(method, path, contentType string, body io.Reader, authenticated bool) (int, string) {
		t.Helper()
		req, err := http.NewRequestWithContext(t.Context(), method, gateway.URL+path, body)
		require.NoError(t, err)
		if authenticated {
			req.Header.Set("Authorization", "Bearer "+relayTestToken)
		}
		if contentType != "" {
			req.Header.Set("Content-Type", contentType)
		}
		res, err := http.DefaultClient.Do(req)
		require.NoError(t, err)
		defer res.Body.Close()
		raw, err := io.ReadAll(res.Body)
		require.NoError(t, err)
		return res.StatusCode, string(raw)
	}
	submit := func() (int, string) {
		t.Helper()
		var body bytes.Buffer
		form := multipart.NewWriter(&body)
		require.NoError(t, form.WriteField("model", ocrModel))
		require.NoError(t, form.WriteField("optionalPayload", `{"useDocOrientationClassify":false}`))
		part, err := form.CreateFormFile("file", "document.pdf")
		require.NoError(t, err)
		_, err = fmt.Fprint(part, "%PDF-1.4\nfixture")
		require.NoError(t, err)
		require.NoError(t, form.Close())
		return request(http.MethodPost, jobs, form.FormDataContentType(), &body, true)
	}

	code, body := submit()
	require.Equal(t, http.StatusOK, code, body)
	var job struct {
		Data struct {
			JobID     string `json:"jobId"`
			State     string `json:"state"`
			ResultURL struct {
				JSONURL string `json:"jsonUrl"`
			} `json:"resultUrl"`
		} `json:"data"`
	}
	require.NoError(t, json.Unmarshal([]byte(body), &job))
	publicID := job.Data.JobID
	require.NotEmpty(t, publicID)
	require.NotEqual(t, "private-job-id", publicID)
	var task model.Task
	require.NoError(t, model.DB.Where("task_id = ?", publicID).First(&task).Error)

	originalFactory := service.GetTaskAdaptorFunc
	service.GetTaskAdaptorFunc = func(platform constant.TaskPlatform) service.TaskPollingAdaptor {
		return relay.GetTaskAdaptor(platform)
	}
	t.Cleanup(func() { service.GetTaskAdaptorFunc = originalFactory })
	providerID := task.GetUpstreamTaskID()
	service.DispatchPlatformUpdate(t.Context(), "paddleocr", map[int][]string{channel.Id: {providerID}}, map[string]*model.Task{providerID: &task})
	require.NoError(t, model.DB.First(&task, task.ID).Error)
	require.Equal(t, model.TaskStatus(model.TaskStatusSuccess), task.Status)

	code, body = request(http.MethodGet, jobs+"/"+publicID, "", nil, true)
	require.Equal(t, http.StatusOK, code, body)
	require.NoError(t, json.Unmarshal([]byte(body), &job))
	assert.Equal(t, "done", job.Data.State)
	assert.NotContains(t, body, "signature=private")
	assert.NotContains(t, body, "private-job-id")
	artifact := strings.TrimPrefix(job.Data.ResultURL.JSONURL, gateway.URL)
	require.True(t, strings.HasPrefix(artifact, "/v1/tasks/"))
	code, body = request(http.MethodGet, artifact, "", nil, false)
	require.Equal(t, http.StatusOK, code, body)
	require.Equal(t, result, body)

	code, _ = request(http.MethodGet, jobs+"/"+publicID, "", nil, false)
	require.Equal(t, http.StatusUnauthorized, code)
	refuse.Store(true)
	code, body = submit()
	require.GreaterOrEqual(t, code, http.StatusBadRequest, body)
	assert.EqualValues(t, 2, submissions.Load(), "ambiguous submissions must not repeat")
}
