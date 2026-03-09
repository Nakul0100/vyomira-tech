FROM python:3.11-slim

WORKDIR /app

RUN addgroup --gid 1001 vyomira && \
    adduser --uid 1001 --gid 1001 --disabled-password --gecos "" vyomira

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN chown -R vyomira:vyomira /app

USER vyomira

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD python -c "import httpx; httpx.get('http://localhost:8000/health')" || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
