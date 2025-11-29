import React, { useState, useRef, useEffect } from "react";   
import { Link } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import "bootstrap/dist/css/bootstrap.min.css";
import "./AppUI.css";  // Import styles

const backgroundImages = [
  "/background_images/cardinal_bird_branches_137018_3840x2160.jpg",
  "/background_images/cheetah_wildlife-wallpaper-3840x2160.jpg",  
  "/background_images/deer_antlers_blur_110347_3840x2160.jpg",
  "/background_images/eagle_bird_predator_113991_3840x2160.jpg",
  "/background_images/kangaroo_funny_wildlife_139387_3840x2160.jpg",
  "/background_images/lion_animal_predator_big_cat_199416_3840x2160.jpg",
  "/background_images/owl_bird_glance_141391_3840x2160.jpg",
  "/background_images/parrot_macaw_bird_120145_3840x2160.jpg",
  "/background_images/snow_leopard_big_cat_carnivore_59922_3840x2160.jpg",
  "/background_images/wolf_howling_snow_113414_3840x2160.jpg",
  "/background_images/wolf_predator_muzzle_106504_3840x2160.jpg"
];

const AppUI = ({ handleFileChange, handleUpload, species, messages, userInput, setUserInput, handleChatSubmit }) => {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [currentBg, setCurrentBg] = useState(backgroundImages[0]);
  const chatboxRef = useRef(null);


  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBg((prevBg) => {
        const nextIndex = (backgroundImages.indexOf(prevBg) + 1) % backgroundImages.length;
        return backgroundImages[nextIndex];
      });
    }, 5000); // Change image every 5 seconds

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (chatboxRef.current) {
      chatboxRef.current.scrollTop = chatboxRef.current.scrollHeight;
    }
  }, [messages]); // Runs whenever messages change


  

  const onDrop = (acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      handleFileChange(file); // Pass file to App.js
      setPreviewUrl(URL.createObjectURL(file));
    }
  };    
  

  // Drag & Drop Hook
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: "image/*",  
  }); 
  return (
    
    
    <div className="d-flex flex-column min-vh-100">
      <div className="background-container" style={{ backgroundImage: `url(${currentBg})` }}></div>
      
      {/* NavBar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-pink">
        <div className="container">
          <span className="navbar-brand fw-bold">Animal Species Detector</span>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-targe  t="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link to="/ " className="nav-link">Home</Link>
              </li>
              <li className="nav-item">
              <Link to="/HowItWorks" className="nav-link">How It Works</Link>
              </li>
              <li className="nav-item">
              <Link to="/SpeciesDatab" className="nav-link">Species Database</Link>
              </li>
              <li className="nav-item">
              <Link to="/AboutUs" className="nav-link">About Us</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container flex-grow-1 mt-5">

        {/* Upload Section */}
        <div className="card shadow-lg p-4 upload-card mb-4">
          <h3 className="text-center">Updated text</h3>

          {/* Drag & Drop Area */}
          <div {...getRootProps()} className={`dropzone ${isDragActive ? "active-dropzone" : ""}`}>
            <input {...getInputProps()} />
            <p className="text-center">
              {isDragActive ? "Drop the image here..." : "Drag & Drop an image or Click to Upload"}
            </p>
          </div>

          {/* Image Preview (Fixed Size ) */}
          {previewUrl && (
            <div className="preview-container">
              <img src={previewUrl} alt="Preview" className="preview-img" />
            </div>    
          )}    

          <button onClick={handleUpload} className="btn-upload btn-primary mt-3">Predict</button>
          {species && <p className="mt-3 text-center fw-bold"><strong>Detected Species:</strong> {species}</p>}
        </div>

        {/* Chatbot Section */}
        <div className="card shadow-lg p-4">
          <h3 className="text-center">Updated text</h3>
          <div ref={chatboxRef} className="chat-box border rounded p-3 mb-3">
            {messages.length === 0 ? (
              <p className="text-muted text-center">Start a conversation. ..</p>
            ) : (
              messages.map((msg, index) => (
                <div key={index} className={`mb-2 ${msg.sender === "user" ? "text-end" : "text-start"}`}>
                  <span className={`badge ${msg.sender === "user" ? "bg-primary" : "bg-secondary"}`}>
                    {msg.sender === "user" ? "You" : "Bot"}
                  </span>
                  <p className="d-inline-block px-2 py-1 rounded">{msg.text}</p>
                </div>
              ))
            )}
          </div> 
          <div className="input-group">
            <input type="text" className="form-control" placeholder="Ask about animals..." value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleChatSubmit()}/>
            <button onClick={handleChatSubmit} className="btn btn-success">Send</button>  
          </div>
        </div>

      </div>

      {/* Footer */}
      <footer className="mt-auto">
        <p>© 2025 Animal Species Detector. All Rights Reserved.</p>
      </footer> 

    </div>
  );
};

export default AppUI;
