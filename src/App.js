import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import React, { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import AppUI from "./AppUI";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import SpeciesData from "./pages/SpeciesData";
import AboutUs from "./pages/AboutUs";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [species, setSpecies] = useState("");
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState("");

  const handleFileChange = (file) => {
    setSelectedFile(file);  
  };

  const handleUpload = async () => {
    if (!selectedFile) {    
      alert("Please select an image first.");
      return; 
    }
  
    const formData = new FormData();
    formData.append("image", selectedFile);
  
    try {
      // Step 1: Send image to the backend for prediction
      const response = await axios.post("http://127.0.0.1:5000/predict", formData);
      const detectedSpecies = response.data.species;
      setSpecies(detectedSpecies);
  
      // Step 2: Automatically request an overview from the chatbot
      const chatbotResponse = await axios.post("http://127.0.0.1:5000/chatbot", {
        message: `Give me short overview of animal "${detectedSpecies}".`
      });
  
      const botMessage = { sender: "bot", text: chatbotResponse.data.response };
      setMessages((prevMessages) => [...prevMessages, botMessage]);
    } catch (error) {
      console.error("Error processing image or fetching chatbot response:", error);
    }
  };
  

  const handleChatSubmit = async () => {
    if (!userInput.trim()) return;

    const newMessages = [...messages, { sender: "user", text: userInput }];
    setMessages(newMessages);
    setUserInput("");

    try {
      const response = await axios.post("http://127.0.0.1:5000/chatbot", { message: userInput });
      const botMessage = { sender: "bot", text: response.data.response };
      setMessages([...newMessages, botMessage]);
    } catch (error) {
      console.error("Error fetching chatbot response:", error);
    }
  };

  return (  
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <AppUI
              handleFileChange={handleFileChange}
              handleUpload={handleUpload}
              species={species}
              messages={messages}
              userInput={userInput}
              setUserInput={setUserInput}
              handleChatSubmit={handleChatSubmit}
            />
          }
        />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/species-data" element={<SpeciesData />} />
        <Route path="/about-us" element={<AboutUs />} />
      </Routes>
    </Router>
  );
}

export default App;
