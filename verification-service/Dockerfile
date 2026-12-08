FROM python:3.12-slim-bookworm
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY verification-service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY verification-service/app.py .
COPY verification-service/services/ ./services/
COPY database/init.sql /opt/projectflow/init.sql
USER 10001:10001
EXPOSE 5050
CMD ["gunicorn", "--bind", "0.0.0.0:5050", "--timeout", "30", "app:create_app()"]
