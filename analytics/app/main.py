from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import sessions, heatmap

app = FastAPI(
    title="Analytics Microservice",
    version="1.0.0",
    docs_url="/api/py/docs",
    openapi_url="/api/py/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

app.include_router(sessions.router, prefix="/api/py/sessions", tags=["sessions"])
app.include_router(heatmap.router, prefix="/api/py/heatmap", tags=["heatmap"])


@app.get("/health")
async def health():
    return {"status": "ok", "service": "analytics"}
