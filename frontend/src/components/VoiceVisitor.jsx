import { useState, useEffect, useRef } from "react";
import api from "../lib/api.js";

export default function VoiceVisitor() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [conversation, setConversation] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [visitorData, setVisitorData] = useState({
    name: "",
    idNumber: "",
    phone: "",
    reason: "",
    personToVisit: "Admin" // default
  });
  const [loading, setLoading] = useState(false);
  const recognitionRef = useRef(null);

  const questions = [
    "What is your name?",
    "What is your ID number?",
    "What is your phone number?",
    "What is the reason for your visit?"
  ];

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const result = event.results[0][0].transcript;
        setTranscript(result);
        processResponse(result);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
    } else {
      alert('Speech recognition not supported in this browser.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setTranscript("");
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const processResponse = (response) => {
    const lowerResponse = response.toLowerCase().trim();
    const newConversation = [...conversation, {
      question: questions[currentQuestion],
      response: response,
      timestamp: new Date()
    }];
    setConversation(newConversation);

    if (lowerResponse.includes("generate pdf")) {
      generatePDF();
      return;
    }

    if (lowerResponse.includes("print for me")) {
      printVisitor();
      return;
    }

    // Process based on current question
    switch (currentQuestion) {
      case 0: // Name
        if (/^[a-zA-Z\s]+$/.test(response.trim())) {
          setVisitorData(prev => ({ ...prev, name: response.trim() }));
          setCurrentQuestion(1);
          speakQuestion(questions[1]);
        } else {
          speakText("Please provide a valid name with only letters.");
          startListening();
        }
        break;
      case 1: // ID Number
        if (/^\d+$/.test(response.trim())) {
          setVisitorData(prev => ({ ...prev, idNumber: response.trim() }));
          setCurrentQuestion(2);
          speakQuestion(questions[2]);
        } else {
          speakText("Please provide a valid ID number with only numbers.");
          startListening();
        }
        break;
      case 2: // Phone
        if (/^\d{10,}$/.test(response.replace(/\s/g, ''))) {
          setVisitorData(prev => ({ ...prev, phone: response.replace(/\s/g, '') }));
          setCurrentQuestion(3);
          speakQuestion(questions[3]);
        } else {
          speakText("Please provide a valid phone number with only numbers.");
          startListening();
        }
        break;
      case 3: // Reason
        setVisitorData(prev => ({ ...prev, reason: response.trim() }));
        speakText("Thank you. Your details have been recorded. Say 'generate PDF' to generate your visitor pass, or 'print for me' to print it.");
        // Now wait for commands
        break;
      default:
        break;
    }
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const speakQuestion = (question) => {
    speakText(question);
    setTimeout(() => startListening(), 1000); // Wait 1 second before listening
  };

  const generatePDF = async () => {
    if (!visitorData.name || !visitorData.idNumber || !visitorData.phone) {
      speakText("Please complete all details first.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...visitorData,
        voiceConversation: conversation
      };
      const { data } = await api.post("/api/visitors", payload);
      speakText("Visitor registered. Initiating M-Pesa payment to your phone. Generating PDF...");

      // Generate PDF
      const pdfResponse = await api.get(`/api/visitors/${data.visitor._id}/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([pdfResponse.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `visitor_${visitorData.name}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      speakText("PDF generated and downloaded.");
    } catch (err) {
      console.error(err);
      speakText("Failed to generate PDF.");
    } finally {
      setLoading(false);
    }
  };

  const printVisitor = async () => {
    if (!visitorData.name || !visitorData.idNumber || !visitorData.phone) {
      speakText("Please complete all details first.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...visitorData,
        voiceConversation: conversation
      };
      const { data } = await api.post("/api/visitors", payload);
      speakText("Visitor registered. Initiating M-Pesa payment to your phone. Opening print dialog...");

      // Generate PDF and open in new window for printing
      const pdfResponse = await api.get(`/api/visitors/${data.visitor._id}/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([pdfResponse.data]));
      const printWindow = window.open(url);
      printWindow.onload = () => {
        printWindow.print();
      };
      speakText("Print dialog opened.");
    } catch (err) {
      console.error(err);
      speakText("Failed to print.");
    } finally {
      setLoading(false);
    }
  };

  const startRegistration = () => {
    setCurrentQuestion(0);
    speakQuestion(questions[0]);
  };

  return (
    <div className="max-w-2xl mx-auto mt-6">
      <div className="bg-white rounded-2xl shadow-soft p-6">
        <h1 className="text-2xl font-semibold text-slate-800 mb-2">Voice Visitor Registration</h1>
        <p className="text-slate-600 mb-6">Speak your responses to the questions.</p>

        <div className="mb-4">
          <button
            onClick={startRegistration}
            className="px-6 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700 mr-4"
            disabled={loading}
          >
            Start Voice Registration
          </button>
          {isListening && <span className="text-red-500">Listening...</span>}
        </div>

        <div className="mb-4">
          <h3 className="font-semibold">Current Question:</h3>
          <p>{questions[currentQuestion] || "Registration complete. Say 'generate PDF' or 'print for me'."}</p>
        </div>

        <div className="mb-4">
          <h3 className="font-semibold">Your Response:</h3>
          <p className="bg-gray-100 p-2 rounded">{transcript}</p>
        </div>

        <div className="mb-4">
          <h3 className="font-semibold">Collected Data:</h3>
          <ul>
            <li>Name: {visitorData.name}</li>
            <li>ID Number: {visitorData.idNumber}</li>
            <li>Phone: {visitorData.phone}</li>
            <li>Reason: {visitorData.reason}</li>
          </ul>
        </div>

        <div className="mb-4">
          <h3 className="font-semibold">Conversation Log:</h3>
          <ul className="bg-gray-50 p-2 rounded max-h-40 overflow-y-auto">
            {conversation.map((entry, index) => (
              <li key={index} className="mb-2">
                <strong>Q:</strong> {entry.question}<br />
                <strong>A:</strong> {entry.response}
              </li>
            ))}
          </ul>
        </div>

        {loading && <p className="text-blue-500">Processing...</p>}
      </div>
    </div>
  );
}