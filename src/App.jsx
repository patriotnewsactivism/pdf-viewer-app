import React, { useState, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import axios from 'axios';
import './App.css';

function App() {
  const [pdfFiles, setPdfFiles] = useState([]);
  const [currentPdf, setCurrentPdf] = useState(null);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pages, setPages] = useState([]);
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
    
    try {
      // For demo purposes, we'll create sample pages
      // In a real implementation, we would render PDF pages to images
      const samplePages = [
        { id: 1, content: `Cover Page\n${pdf.name}\n\nNeat Stylish PDF Viewer\nWith Flip Book Effect` },
        { id: 2, content: `Table of Contents\n\n1. Introduction ............ 1\n2. Chapter One ............. 2\n3. Chapter Two ............. 5\n4. Chapter Three ........... 10\n5. Conclusion .............. 15` },
        { id: 3, content: `Introduction\n\nThis is a sample PDF document with flip book effect. The react-pageflip library provides realistic page turning animations.\n\nFeatures:\n• Smooth page flipping\n• Touch support for mobile devices\n• Customizable styling\n• Keyboard navigation` },
        { id: 4, content: `Chapter One\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\n\nDuis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.` },
        { id: 5, content: `Chapter Two\n\nSed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.\n\nNemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.` },
        { id: 6, content: `Chapter Three\n\nBut I must explain to you how all this mistaken idea of denouncing pleasure and praising pain was born and I will give you a complete account of the system, and expound the actual teachings of the great explorer of the truth, the master-builder of human happiness.\n\nNo one rejects, dislikes, or avoids pleasure itself, because it is pleasure, but because those who do not know how to pursue pleasure rationally encounter consequences that are extremely painful.` },
        { id: 7, content: `Conclusion\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\n\nDuis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.` },
        { id: 8, content: `Thank You!\n\nThis concludes our sample document.\n\nFor more information, please visit our website or contact our support team.` }
      ];
      
      setPages(samplePages);
      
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
        {currentPdf && pages.length > 0 && (
          <div className="viewer-container">
            <HTMLFlipBook
              width={800}
              height={600}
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
              {pages.map((page, index) => (
                <Page key={page.id} number={page.id}>
                  <div className="page-inner">
                    <pre className="page-text">{page.content}</pre>
                  </div>
                </Page>
              ))}
            </HTMLFlipBook>
            
            {/* Navigation Controls */}
            <div className="navigation-controls">
              <button onClick={prevPage} className="nav-button">Previous</button>
              <button onClick={nextPage} className="nav-button">Next</button>
            </div>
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