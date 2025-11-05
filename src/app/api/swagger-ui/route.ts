import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // Detectar si estamos en producción
  const isProduction = process.env.NODE_ENV === "production";
  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : isProduction
      ? "https://amaxoft-admin-bzt1fxmdg-amaxofts-projects.vercel.app"
      : "http://localhost:3000";

  const swaggerHtml = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AMAXOFT API Documentation</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.10.5/swagger-ui.css" />
    <style>
        html {
            box-sizing: border-box;
            overflow: -moz-scrollbars-vertical;
            overflow-y: scroll;
        }
        *, *:before, *:after {
            box-sizing: inherit;
        }
        body {
            margin:0;
            background: #fafafa;
        }
        .swagger-ui .topbar {
            display: none;
        }
        .swagger-ui .info {
            margin: 20px 0;
        }
        .swagger-ui .scheme-container {
            background: #f7f7f7;
            padding: 10px;
            border-radius: 4px;
            margin: 20px 0;
        }
        .swagger-ui .info .title {
            color: #3b82f6;
        }
        .swagger-ui .btn.authorize {
            background-color: #3b82f6;
            border-color: #3b82f6;
        }
        .swagger-ui .btn.authorize:hover {
            background-color: #2563eb;
            border-color: #2563eb;
        }
        .swagger-ui .opblock.opblock-post {
            border-color: #10b981;
        }
        .swagger-ui .opblock.opblock-post .opblock-summary {
            border-color: #10b981;
        }
        .swagger-ui .opblock.opblock-get {
            border-color: #3b82f6;
        }
        .swagger-ui .opblock.opblock-get .opblock-summary {
            border-color: #3b82f6;
        }
        .swagger-ui .opblock.opblock-put {
            border-color: #f59e0b;
        }
        .swagger-ui .opblock.opblock-put .opblock-summary {
            border-color: #f59e0b;
        }
        .swagger-ui .opblock.opblock-delete {
            border-color: #ef4444;
        }
        .swagger-ui .opblock.opblock-delete .opblock-summary {
            border-color: #ef4444;
        }
        /* Mostrar componentes de modelos */
        .swagger-ui .model-container {
            display: block !important;
        }
        .swagger-ui .model-box {
            display: block !important;
        }
        .swagger-ui .model-title {
            display: block !important;
        }
        .swagger-ui .model-toggle {
            display: block !important;
        }
    </style>
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.5/swagger-ui-bundle.js"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.5/swagger-ui-standalone-preset.js"></script>
    <script>
        window.onload = function() {
            // Usar la URL base correcta según el entorno
            const baseUrl = '${baseUrl}';
            const swaggerUrl = baseUrl + '/api/swagger.json?' + new Date().getTime();
            const swaggerVercelUrl = baseUrl + '/api/swagger-vercel?' + new Date().getTime();
            const swaggerManualUrl = baseUrl + '/api/swagger-manual?' + new Date().getTime();
            
            console.log('Environment:', '${isProduction ? "production" : "development"}');
            console.log('Base URL:', baseUrl);
            console.log('Loading Swagger spec from:', swaggerUrl);
            
            // Cargar la especificación desde el endpoint optimizado para Vercel PRIMERO
            fetch(swaggerVercelUrl, {
                cache: 'no-cache',
                headers: {
                    'Cache-Control': 'no-cache',
                    'Accept': 'application/json'
                }
            })
                .then(response => {
                    console.log('Vercel Swagger response status:', response.status);
                    console.log('Vercel Swagger response headers:', response.headers);
                    if (!response.ok) {
                        throw new Error('HTTP ' + response.status + ': ' + response.statusText);
                    }
                    return response.json();
                })
                .then(spec => {
                    console.log('Vercel Swagger spec loaded successfully');
                    console.log('Spec servers:', spec.servers);
                    console.log('Total paths:', Object.keys(spec.paths || {}).length);
                    console.log('Paths:', Object.keys(spec.paths || {}));
                    
                    const ui = SwaggerUIBundle({
                        spec: spec,
                        dom_id: '#swagger-ui',
                        deepLinking: true,
                        presets: [
                            SwaggerUIBundle.presets.apis,
                            SwaggerUIStandalonePreset
                        ],
                        plugins: [
                            SwaggerUIBundle.plugins.DownloadUrl
                        ],
                        layout: "StandaloneLayout",
                        docExpansion: "list",
                        tryItOutEnabled: true,
                        filter: false, // Deshabilitar filtros
                        validatorUrl: null, // Deshabilitar validación externa
                        defaultModelsExpandDepth: 1, // Mostrar modelos expandidos
                        defaultModelExpandDepth: 1, // Profundidad de expansión de modelos
                        showModels: true, // Mostrar modelos explícitamente
                        requestInterceptor: function(request) {
                            // Agregar headers de autenticación si es necesario
                            console.log('Making request to:', request.url);
                            return request;
                        },
                        onComplete: function() {
                            console.log('Vercel SwaggerUI loaded successfully');
                            // Asegurar que los modelos se muestren correctamente
                            setTimeout(() => {
                                const modelElements = document.querySelectorAll('.model-container, .model-box, .model-title, .model-toggle');
                                modelElements.forEach(el => el.style.display = 'block');
                            }, 1000);
                        },
                        onFailure: function(data) {
                            console.error('Vercel SwaggerUI failed to load:', data);
                            document.getElementById('swagger-ui').innerHTML = 
                                '<div style="padding: 20px; text-align: center; color: #ef4444;">' +
                                '<h2>Error en SwaggerUI Vercel</h2>' +
                                '<p>Detalles: ' + JSON.stringify(data) + '</p>' +
                                '</div>';
                        }
                    });
                })
                .catch(error => {
                    console.error('Error loading Vercel Swagger spec, trying JSDoc fallback:', error);
                    console.log('Trying JSDoc Swagger spec from:', swaggerUrl);
                    
                    // Fallback al JSDoc original
                    fetch(swaggerUrl, {
                        cache: 'no-cache',
                        headers: {
                            'Cache-Control': 'no-cache',
                            'Accept': 'application/json'
                        }
                    })
                        .then(response => {
                            console.log('Vercel Swagger response status:', response.status);
                            if (!response.ok) {
                                throw new Error('HTTP ' + response.status + ': ' + response.statusText);
                            }
                            return response.json();
                        })
                        .then(spec => {
                            console.log('Vercel Swagger spec loaded successfully');
                            console.log('Total paths:', Object.keys(spec.paths || {}).length);
                            console.log('Paths:', Object.keys(spec.paths || {}));
                            
                            const ui = SwaggerUIBundle({
                                spec: spec,
                                dom_id: '#swagger-ui',
                                deepLinking: true,
                                presets: [
                                    SwaggerUIBundle.presets.apis,
                                    SwaggerUIStandalonePreset
                                ],
                                plugins: [
                                    SwaggerUIBundle.plugins.DownloadUrl
                                ],
                                layout: "StandaloneLayout",
                                docExpansion: "list",
                                tryItOutEnabled: true,
                                filter: false,
                                validatorUrl: null,
                                requestInterceptor: function(request) {
                                    console.log('Making request to:', request.url);
                                    return request;
                                },
                                onComplete: function() {
                                    console.log('Vercel SwaggerUI loaded successfully');
                                    setTimeout(() => {
                                        const modelElements = document.querySelectorAll('.model-container, .model-box, .model-title, .model-toggle');
                                        modelElements.forEach(el => el.style.display = 'block');
                                    }, 1000);
                                },
                                onFailure: function(data) {
                                    console.error('Vercel SwaggerUI failed to load:', data);
                                    document.getElementById('swagger-ui').innerHTML = 
                                        '<div style="padding: 20px; text-align: center; color: #ef4444;">' +
                                        '<h2>Error en SwaggerUI Vercel</h2>' +
                                        '<p>Detalles: ' + JSON.stringify(data) + '</p>' +
                                        '</div>';
                                }
                            });
                        })
                        .catch(fallbackError => {
                            console.error('Error loading Vercel Swagger spec, trying manual fallback:', fallbackError);
                            console.log('Trying manual Swagger spec from:', swaggerManualUrl);
                            
                            // Último fallback al manual
                            fetch(swaggerManualUrl, {
                                cache: 'no-cache',
                                headers: {
                                    'Cache-Control': 'no-cache',
                                    'Accept': 'application/json'
                                }
                            })
                                .then(response => {
                                    console.log('Manual Swagger response status:', response.status);
                                    if (!response.ok) {
                                        throw new Error('HTTP ' + response.status + ': ' + response.statusText);
                                    }
                                    return response.json();
                                })
                                .then(spec => {
                                    console.log('Manual Swagger spec loaded successfully');
                                    console.log('Total paths:', Object.keys(spec.paths || {}).length);
                                    console.log('Paths:', Object.keys(spec.paths || {}));
                                    
                                    const ui = SwaggerUIBundle({
                                        spec: spec,
                                        dom_id: '#swagger-ui',
                                        deepLinking: true,
                                        presets: [
                                            SwaggerUIBundle.presets.apis,
                                            SwaggerUIStandalonePreset
                                        ],
                                        plugins: [
                                            SwaggerUIBundle.plugins.DownloadUrl
                                        ],
                                        layout: "StandaloneLayout",
                                        docExpansion: "list",
                                        tryItOutEnabled: true,
                                        filter: false,
                                        validatorUrl: null,
                                        defaultModelsExpandDepth: 1,
                                        defaultModelExpandDepth: 1,
                                        showModels: true,
                                        requestInterceptor: function(request) {
                                            console.log('Making request to:', request.url);
                                            return request;
                                        },
                                        onComplete: function() {
                                            console.log('Manual SwaggerUI loaded successfully');
                                            setTimeout(() => {
                                                const modelElements = document.querySelectorAll('.model-container, .model-box, .model-title, .model-toggle');
                                                modelElements.forEach(el => el.style.display = 'block');
                                            }, 1000);
                                        },
                                        onFailure: function(data) {
                                            console.error('Manual SwaggerUI failed to load:', data);
                                            document.getElementById('swagger-ui').innerHTML = 
                                                '<div style="padding: 20px; text-align: center; color: #ef4444;">' +
                                                '<h2>Error en SwaggerUI Manual</h2>' +
                                                '<p>Detalles: ' + JSON.stringify(data) + '</p>' +
                                                '</div>';
                                        }
                                    });
                                })
                                .catch(manualError => {
                                    console.error('Error loading manual Swagger spec:', manualError);
                                    document.getElementById('swagger-ui').innerHTML = 
                                        '<div style="padding: 20px; text-align: center; color: #ef4444;">' +
                                        '<h2>Error cargando la documentación</h2>' +
                                        '<p>Error original: ' + error.message + '</p>' +
                                        '<p>Error Vercel: ' + fallbackError.message + '</p>' +
                                        '<p>Error manual: ' + manualError.message + '</p>' +
                                        '<p>URLs intentadas:</p>' +
                                        '<ul style="text-align: left; display: inline-block;">' +
                                        '<li>' + swaggerUrl + '</li>' +
                                        '<li>' + swaggerVercelUrl + '</li>' +
                                        '<li>' + swaggerManualUrl + '</li>' +
                                        '</ul>' +
                                        '</div>';
                                });
                        });
                });
        };
    </script>
</body>
</html>
  `;

  return new NextResponse(swaggerHtml, {
    headers: {
      "Content-Type": "text/html",
    },
  });
}
