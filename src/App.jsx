import React, { useState } from "react";
import { Container, Row, Col, Button, Card, Form } from "react-bootstrap";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.js`;

export default function App() {
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => setFile(e.target.files[0]);

  // PDF → Word (simple text extraction)
  const convertToWord = async () => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async function () {
      const typedarray = new Uint8Array(this.result);
      const pdf = await pdfjsLib.getDocument(typedarray).promise;
      let text = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map((item) => item.str).join(" ") + "\n";
      }
      const blob = new Blob([text], { type: "application/msword" });
      saveAs(blob, "converted.doc");
    };
    reader.readAsArrayBuffer(file);
  };

  // PDF → Excel
  const convertToExcel = async () => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async function () {
      const typedarray = new Uint8Array(this.result);
      const pdf = await pdfjsLib.getDocument(typedarray).promise;
      let rows = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        rows.push(content.items.map((item) => item.str));
      }
      const ws = XLSX.utils.aoa_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "PDFData");
      XLSX.writeFile(wb, "converted.xlsx");
    };
    reader.readAsArrayBuffer(file);
  };

  // PDF → JPEG
  const convertToJPEG = async () => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async function () {
      const typedarray = new Uint8Array(this.result);
      const pdf = await pdfjsLib.getDocument(typedarray).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: ctx, viewport }).promise;
      canvas.toBlob((blob) => {
        saveAs(blob, "converted.jpeg");
      }, "image/jpeg");
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <Container className="my-5">
      <Row className="justify-content-center">
        <Col md={6}>
          <Card className="shadow-lg p-4 rounded-4">
            <h3 className="text-center mb-4">PDF Converter</h3>
            <Form.Group className="mb-3">
              <Form.Label>Upload PDF</Form.Label>
              <Form.Control type="file" accept="application/pdf" onChange={handleFileChange} />
            </Form.Group>
            <div className="d-flex justify-content-around mt-3">
              <Button variant="primary" onClick={convertToWord}>PDF → Word</Button>
              <Button variant="success" onClick={convertToExcel}>PDF → Excel</Button>
              <Button variant="danger" onClick={convertToJPEG}>PDF → JPEG</Button>
            </div>
          </Card>
        </Col>
      </Row>

      <footer className="text-center mt-5 text-muted">
        <p>Created by <strong>Harsh Patel</strong></p>
      </footer>
    </Container>
  );
}
