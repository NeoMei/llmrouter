package plugins_test

import (
	"testing"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/pkg/jsplugin"
	"github.com/QuantumNous/new-api/plugins"
	"github.com/stretchr/testify/require"
)

func TestPaddleOCRNativeProtocol(t *testing.T) {
	source, err := plugins.Source("paddleocr")
	require.NoError(t, err)
	plugin, err := jsplugin.NewRegistry().RegisterFactory(source, jsplugin.Options{Key: "paddleocr"})
	require.NoError(t, err)

	call := func(hook string, want string, args ...any) map[string]any {
		t.Helper()
		result, err := plugin.Engine.Call(t.Context(), hook, args...)
		require.NoError(t, err)
		data, err := common.Marshal(result)
		require.NoError(t, err)
		if want != "" {
			require.JSONEq(t, want, string(data))
		}
		var object map[string]any
		require.NoError(t, common.Unmarshal(data, &object))
		return object
	}
	ctx := map[string]any{
		"baseUrl": "https://paddleocr.aistudio-app.com/api/v2/ocr/jobs/",
		"apiKey":  "fixture-secret", "taskId": "provider-job-1", "upstreamModel": "PaddleOCR-VL-1.6",
		"requestBody": map[string]any{"optionalPayload": `{"useDocOrientationClassify":false}`},
		"files":       []map[string]any{{"ref": "file:0", "field": "file", "size": 200}},
	}
	call("buildSubmitRequest", `{"url":"https://paddleocr.aistudio-app.com/api/v2/ocr/jobs","method":"POST","headers":{"Authorization":"Bearer fixture-secret"},"bodyType":"multipart","parts":[{"name":"model","value":"PaddleOCR-VL-1.6"},{"name":"optionalPayload","value":"{\"useDocOrientationClassify\":false}"},{"name":"file","fileRef":"file:0"}],"action":"ocr"}`, ctx)
	call("parseSubmitResponse", `{"taskId":"provider-job-1","taskData":{"code":0,"data":{"jobId":"provider-job-1"}}}`, ctx,
		map[string]any{"statusCode": 200, "body": map[string]any{"code": 0, "data": map[string]any{"jobId": "provider-job-1"}}})
	_, err = plugin.Engine.Call(t.Context(), "parseSubmitResponse", ctx,
		map[string]any{"statusCode": 200, "body": map[string]any{"code": 8, "data": map[string]any{"jobId": "provider-job-1"}}})
	require.Error(t, err)
	call("buildQueryRequest", `{"url":"https://paddleocr.aistudio-app.com/api/v2/ocr/jobs/provider-job-1","method":"GET","headers":{"Authorization":"Bearer fixture-secret"}}`, ctx)
	call("parseTaskResult", `{"status":"IN_PROGRESS"}`, ctx, map[string]any{"code": 0, "data": map[string]any{"state": "running"}})
	call("parseTaskResult", `{"status":"FAILURE","reason":"PaddleOCR job failed"}`, ctx, map[string]any{"code": 0, "data": map[string]any{"state": "failed"}})

	task := map[string]any{"task_id": "task_public", "status": "SUCCESS", "data": map[string]any{"code": 0, "data": map[string]any{
		"jobId": "provider-job-1", "state": "done", "extractProgress": map[string]any{"totalPages": 2, "extractedPages": 2},
		"resultUrl": map[string]any{"jsonUrl": "https://paddleocr-store-2.bj.bcebos.com/report?sig=private"},
	}}}
	value, err := plugin.Engine.CallPath(t.Context(), "native", []string{"jobStatus"}, map[string]any{"artifacts": map[string]any{"document": map[string]any{"url": "https://gateway.example/result"}}}, task)
	require.NoError(t, err)
	data, err := common.Marshal(value)
	require.NoError(t, err)
	require.JSONEq(t, `{"code":0,"msg":"","data":{"jobId":"task_public","state":"done","extractProgress":{"totalPages":2,"extractedPages":2},"resultUrl":{"jsonUrl":"https://gateway.example/result"}}}`, string(data))
	require.NotContains(t, string(data), "private")
}
