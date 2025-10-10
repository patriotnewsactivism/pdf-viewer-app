import React, { useState, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { pdfjs, Document, Page as PdfPage } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import './App.css';

// Set workerSrc for pdfjs
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.js',
  import.meta.url,
).toString();

function App() {
  const [pdfFiles, setPdfFiles] = useState([]);
  const [currentPdf, setCurrentPdf] = useState(null);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [numPages, setNumPages] = useState(null);
  const dropzoneRef = useRef(null);
  const flipBookRef = useRef();

  // Handle drag and drop events
  const handleDragOver = (e) => {
    e.preventDefault();
    if (dropzoneRef.current) {
      dropzoneRef.current.classList.add('active');
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    if (dropzoneRef.current) {
      dropzoneRef.current.classList.remove('active');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (dropzoneRef.current) {
      dropzoneRef.current.classList.remove('active');
    }
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  // Handle file input
  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
  };

  // Process uploaded files
  const handleFiles = (files) => {
    const pdfFiles = files.filter(file => file.type === 'application/pdf');
    
    if (pdfFiles.length === 0) {
      setError('Please upload PDF files only.');
      return;
    }
    
    const newPdfFiles = pdfFiles.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      url: URL.createObjectURL(file),
      file: file
    }));
    
    setPdfFiles(prev => [...prev, ...newPdfFiles]);
    
    // Automatically load the first PDF if none is loaded
    if (!currentPdf && newPdfFiles.length > 0) {
      loadPdf(newPdfFiles[0]);
    }
  };

  // Load PDF and generate summary
  const loadPdf = async (pdf) => {
    setCurrentPdf(pdf);
    setSummary('');
    setError('');
    setLoading(true);
    setNumPages(null);
    
    try {
      // Simulate AI summary generation
      const simulatedSummary = `This is a simulated AI-generated summary for the PDF document "${pdf.name}". 
      The document contains multiple chapters covering various topics with a detailed introduction and conclusion. 
      The react-pageflip library provides an engaging reading experience with realistic page turning effects.`;
      
      setSummary(simulatedSummary);
    } catch (err) {
      setError('Failed to load PDF. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  // Navigation functions
  const nextPage = () => {
    if (flipBookRef.current) {
      flipBookRef.current.getPageFlip().flipNext();
    }
  };

  const prevPage = () => {
    if (flipBookRef.current) {
      flipBookRef.current.getPageFlip().flipPrev();
    }
  };

  // Page component for flip book
  const Page = React.forwardRef(({ children, className }, ref) => {
    return (
      <div className={`demoPage ${className}`} ref={ref}>
        <div className="page-content">
          {children}
        </div>
      </div>
    );
  });

  return (
    <div className="App">
      <div className="header">
        <h1>Neat Stylish PDF Viewer</h1>
        <p>Flip through pages with realistic book flipping effect</p>
      </div>
      
      {/* Drag and drop area */}
      <div 
        ref={dropzoneRef}
        className="dropzone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input').click()}
      >
        <p>Drag & drop PDF files here or click to browse</p>
        <input 
          id="file-input"
          type="file" 
          multiple 
          accept=".pdf" 
          onChange={handleFileInput}
          style={{ display: 'none' }}
        />
      </div>
      
      {error && <div className="error">{error}</div>}
      
      <div className="pdf-container">
        {/* PDF Flip Book Viewer */}
        {currentPdf && (
          <div className="viewer-container">
            <Document
              file={currentPdf.url}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={console.error}
            >
              {numPages && (
                <HTMLFlipBook
                  width={500}
                  height={700}
                  size="stretch"
                  minWidth={315}
                  maxWidth={1000}
                  minHeight={400}
                  maxHeight={1533}
                  maxShadowOpacity={0.5}
                  showCover={true}
                  mobileScrollSupport={true}
                  className="demo-book"
                  ref={flipBookRef}
                >
                  {Array.from(new Array(numPages), (el, index) => (
                    <Page key={`page_${index + 1}`} number={index + 1}>
                      <div className="page-inner">
                        <PdfPage pageNumber={index + 1} width={500} />
                      </div>
                    </Page>
                  ))}
                </HTMLFlipBook>
              )}
            </Document>
            
            {/* Navigation Controls */}
            {numPages && (
              <div className="navigation-controls">
                <button onClick={prevPage} className="nav-button">Previous</button>
                <button onClick={nextPage} className="nav-button">Next</button>
              </div>
            )}
          </div>
        )}
        
        {/* Summary Section */}
        <div className="summary-container">
          <h2>AI-Generated Summary</h2>
          {loading ? (
            <div className="loading">Generating summary...</div>
          ) : summary ? (
            <div className="summary-content">{summary}</div>
          ) : (
            <p>Upload a PDF and select it to generate an AI summary.</p>
          )}
        </div>
      </div>
      
      {/* File List */}
      {pdfFiles.length > 0 && (
        <div className="file-list">
          <h2>Uploaded PDFs</h2>
          {pdfFiles.map(pdf => (
            <div 
              key={pdf.id}
              className={`file-item ${currentPdf && currentPdf.id === pdf.id ? 'active' : ''}`}
              onClick={() => loadPdf(pdf)}
            >
              {pdf.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;