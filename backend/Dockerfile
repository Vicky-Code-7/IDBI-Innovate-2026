FROM registry.redhat.io/ubi9/python-311-minimal:latest

WORKDIR /app

RUN microdnf install -y gcc && microdnf clean all

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

RUN useradd -m -u 1001 appuser
USER 1001

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000"]
