
import { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
const videoConstraints = { width:640, height:480, facingMode:"user" };
export default function WebcamCapture({ onCapture }){
  const webcamRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(null);
  const [hasPermission, setHasPermission] = useState(true);
  useEffect(()=>{
    navigator.mediaDevices?.getUserMedia({ video:true }).then(
      ()=>setHasPermission(true),
      ()=>setHasPermission(false)
    );
  },[]);
  const capture = ()=>{
    const imageSrc = webcamRef.current.getScreenshot();
    setImgSrc(imageSrc);
    onCapture && onCapture(imageSrc);
  };
  const retake = ()=>{ setImgSrc(null); onCapture && onCapture(null); };
  if(!hasPermission){
    return <div className="p-4 border border-rose-200 bg-rose-50 rounded-xl"><p className="text-rose-700">Camera access denied. Allow webcam permissions and reload.</p></div>;
  }
  return (
    <div className="space-y-3">
      {imgSrc ? (
        <div className="space-y-3">
          <img src={imgSrc} alt="Captured" className="rounded-xl shadow-soft max-h-80 object-contain bg-black" />
          <div className="flex gap-3"><button onClick={retake} className="px-4 py-2 rounded-xl bg-slate-700 text-white hover:bg-slate-800">Retake</button></div>
        </div>
      ) : (
        <div className="space-y-3">
          <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" videoConstraints={videoConstraints} className="rounded-xl shadow-soft bg-black" mirrored />
          <div className="flex gap-3"><button onClick={capture} className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700">Capture Photo</button></div>
        </div>
      )}
    </div>
  );
}
