import React, { useState, useEffect, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import * as pdfjsLib from 'pdfjs-dist';
import './App.css';

// Set the worker path for PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

function App() {
  const [documents] = useState([
    {
      id: 1,
      title: "Motion to Dismiss the Indictment - Matthew Reardon",
      fileName: "16 - Complete Motion to Dismiss the Indictment - Matthew Reardon (1).pdf",
      filePath: "/16 - Complete Motion to Dismiss the Indictment - Matthew Reardon (1).pdf",
      summary: "This comprehensive legal document presents a motion to dismiss an indictment, arguing that the charges against the defendant should be dropped due to insufficient evidence, procedural errors, or constitutional violations. The motion includes detailed legal arguments and citations to relevant case law and statutes."
    },
    {
      id: 2,
      title: "Response in Opposition to Motion to Dismiss",
      fileName: "20- Response in Opposition to motion to dismiss.pdf",
      filePath: "/20- Response in Opposition to motion to dismiss.pdf",
      summary: "This legal document is a response opposing the motion to dismiss, providing counterarguments and evidence to support why the case should proceed. It systematically refutes the arguments presented in the original motion and includes detailed legal analysis with citations to case law and statutes."
    }
  ]);
  
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [summary, setSummary] = useState('');
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const flipBookRef = useRef();
  
  // Set the first document as selected by default
  useEffect(() => {
    if (documents.length > 0 && !selectedDocument) {
      handleDocumentSelect(documents[0]);
    }
  }, [documents, selectedDocument]);

  const handleDocumentSelect = async (doc) => {
    setSelectedDocument(doc);
    setSummary(doc.summary);
    await loadPdfAsImages(doc.filePath);
  };

  // Convert PDF to images
  const loadPdfAsImages = async (filePath) => {
    setLoading(true);
    setPages([]);
    
    try {
      const loadingTask = pdfjsLib.getDocument(filePath);
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;
      setTotalPages(numPages);
      
      const pagePromises = [];
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        pagePromises.push(renderPageAsImage(pdf, pageNum));
      }
      
      const renderedPages = await Promise.all(pagePromises);
      setPages(renderedPages);
      setCurrentPage(0);
    } catch (error) {
      console.error('Error loading PDF:', error);
      // Fallback to simulated content if PDF loading fails
      const fallbackPages = [
        { id: 1, imageUrl: null, text: `Document: ${selectedDocument.title}\n\nThis document is being displayed with flip book effect.` }
      ];
      setPages(fallbackPages);
    } finally {
      setLoading(false);
    }
  };

  // Render a single PDF page as an image
  const renderPageAsImage = async (pdf, pageNum) => {
    try {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.2 });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      
      await page.render(renderContext).promise;
      
      return {
        id: pageNum,
        imageUrl: canvas.toDataURL(),
        text: `Page ${pageNum}`
      };
    } catch (error) {
      return {
        id: pageNum,
        imageUrl: null,
        text: `Page ${pageNum} - Loading failed`
      };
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

  const onPageFlip = (e) => {
    setCurrentPage(e.data);
  };

  // Page component for flip book
  const Page = React.forwardRef(({ children }, ref) => {
    return (
      <div className="flipbook-page" ref={ref}>
        {children.imageUrl ? (
          <img 
            src={children.imageUrl} 
            alt={`Page ${children.id}`}
            className="page-image"
          />
        ) : (
          <div className="page-content">
            <pre className="page-text">{children.text}</pre>
          </div>
        )}
      </div>
    );
  });

  return (
    <div className="App">
      <div className="header">
        <h1>Document Hub</h1>
        <p>View legal documents with realistic flip book effect</p>
      </div>

      <div className="container">
        {/* Document List */}
        <div className="document-list">
          <h2>Available Documents</h2>
          {documents.map(doc => (
            <div 
              key={doc.id}
              className={`document-item ${selectedDocument && selectedDocument.id === doc.id ? 'active' : ''}`}
              onClick={() => handleDocumentSelect(doc)}
            >
              <h3>{doc.title}</h3>
              <p>{doc.fileName}</p>
            </div>
          ))}
        </div>

        {/* Document Viewer */}
        <div className="document-viewer">
          {selectedDocument ? (
            <div className="viewer-content">
              <h2>{selectedDocument.title}</h2>
              {loading ? (
                <div className="loading">
                  <div className="spinner"></div>
                  <p>Loading document pages...</p>
                </div>
              ) : pages.length > 0 ? (
                <div className="flipbook-container">
                  <div className="page-counter">
                    Page {currentPage + 1} of {totalPages}
                  </div>
                  <HTMLFlipBook
                    width={800}
                    height={600}
                    size="fixed"
                    maxShadowOpacity={0.3}
                    showCover={true}
                    mobileScrollSupport={true}
                    className="demo-book"
                    ref={flipBookRef}
                    onFlip={onPageFlip}
                  >
                    {pages.map((page) => (
                      <Page key={page.id} number={page.id}>
                        {page}
                      </Page>
                    ))}
                  </HTMLFlipBook>
                  
                  {/* Navigation Controls */}
                  <div className="navigation-controls">
                    <button onClick={prevPage} className="nav-button">Previous Page</button>
                    <button onClick={nextPage} className="nav-button">Next Page</button>
                  </div>
                </div>
              ) : (
                <div className="error-message">
                  <p>Failed to load document. Please try selecting another document.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="viewer-content">
              <p>Please select a document to view</p>
            </div>
          )}
        </div>
      </div>

      {/* Summary Section */}
      <div className="summary-container">
        <h2>AI-Generated Summary</h2>
        {summary ? (
          <div className="summary-content">{summary}</div>
        ) : (
          <p>Select a document to view its AI-generated summary</p>
        )}
      </div>
    </div>
  );
}

export default App;