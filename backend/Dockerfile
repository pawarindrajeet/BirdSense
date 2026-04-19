# ── Builder stage ─────────────────────────────────────────────
FROM python:3.11-slim AS builder

WORKDIR /build

# System deps for librosa / psycopg2
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libpq-dev libsndfile1 ffmpeg \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --upgrade pip \
 && pip install --prefix=/install --no-cache-dir -r requirements.txt


# ── Runtime stage ─────────────────────────────────────────────
FROM python:3.11-slim AS runtime

WORKDIR /app

# Runtime system libs
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 libsndfile1 ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Copy installed packages
COPY --from=builder /install /usr/local

# Copy application code
COPY . .

# Non-root user for security
RUN useradd -m -u 1001 birdsense \
 && mkdir -p uploads/images uploads/audio model \
 && chown -R birdsense:birdsense /app

USER birdsense

EXPOSE 8000

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
