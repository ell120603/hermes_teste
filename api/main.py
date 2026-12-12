"""Hermes API — entrega focada no front.

Nesta etapa a API tem SOMENTE a rota de saúde, como pedido:
  GET /health
A autenticação, o OCR, a OpenAI e a integração com o ABCD entram depois.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(title="Hermes API", version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_ORIGIN", "http://localhost:4200")],
    allow_credentials=True,
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "hermes-api"}
