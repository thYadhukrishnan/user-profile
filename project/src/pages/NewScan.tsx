import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Image as ImageIcon, Globe, Copy, Download, RefreshCw, MessageSquare, Save } from 'lucide-react';
import ScanFeedbackWidget from '../components/ScanFeedbackWidget';
import DetailedAnalysis from '../components/DetailedAnalysis';
import LimitReachedModal from '../components/LimitReachedModal';
import RegistrationRequiredModal from '../components/RegistrationRequiredModal';
import { getOrCreateSession, recordScanEvent, SessionInfo } from '../lib/sessionManager';
import { uploadImageAndCreateAsset } from '../lib/imageUploadService';

export default function NewScan() {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [currentEventId, setCurrentEventId] = useState<number | null>(null);
  const uploadSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = async () => {
    const session = await getOrCreateSession();
    setSessionInfo(session);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    if (!sessionInfo) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target?.result as string;
      setUploadedImage(imageData);
      setAnalyzing(true);

      try {
        const uploadResult = await uploadImageAndCreateAsset(file, sessionInfo.sessionId);

        if (!uploadResult.success || !uploadResult.imageAssetId) {
          console.error('Image upload failed:', uploadResult.error);
          setAnalyzing(false);
          alert('Failed to upload image. Please try again.');
          return;
        }

        setTimeout(async () => {
          setAnalyzing(false);

          const reportData = {
            brand: 'Rheem',
            tonnage: '3 Ton',
            modelNumber: 'RA1436AJINA',
            serialNumber: 'M2117654321',
            manufactureDate: 'January 2018',
            confidence: '78%',
            equipmentType: 'hvac'
          };

          const eventId = await recordScanEvent(
            sessionInfo.sessionId,
            reportData,
            uploadResult.imageAssetId
          );

          if (eventId) {
            setCurrentEventId(eventId);
          }
          await loadSession();
        }, 2000);
      } catch (error) {
        console.error('Error processing file:', error);
        setAnalyzing(false);
        alert('An error occurred while processing the image. Please try again.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFile = async (file: File) => {
    if (!sessionInfo) return;

    if (sessionInfo.isLimitReached) {
      setShowLimitModal(true);
      return;
    }

    if (sessionInfo.scanCount >= 1) {
      setPendingFile(file);
      setShowRegistrationModal(true);
      return;
    }

    processFile(file);
  };

  const handleRegistrationComplete = async () => {
    setShowRegistrationModal(false);
    await loadSession();

    if (pendingFile) {
      processFile(pendingFile);
      setPendingFile(null);
    }
  };

  const handleRegistrationCancel = () => {
    setShowRegistrationModal(false);
    setPendingFile(null);
  };

  const handleCopyResults = () => {
    const resultsText = `Brand: Rheem
Tonnage: 3 Ton
Model Number: RA1436AJINA
Serial Number: M2117654321
Manufacture Date: January 2018
Confidence: 78%`;
    navigator.clipboard.writeText(resultsText);
  };

  return (
    <div>
      <section ref={uploadSectionRef} className="py-12 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-[#0078AE] rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Upload Equipment Photo
            </h2>

            {!uploadedImage ? (
              <div
                className={`relative border-3 border-dashed rounded-xl p-12 text-center transition-all ${
                  dragActive
                    ? 'border-[#0078AE] bg-blue-50'
                    : 'border-gray-300 hover:border-[#0078AE] hover:bg-gray-50'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Drag and drop your image here
                </h3>
                <p className="text-gray-600 mb-6">
                  Or click to browse from your device
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <label className="inline-flex items-center px-6 py-3 bg-[#0078AE] text-white rounded-lg font-semibold hover:bg-[#006494] transition-colors cursor-pointer">
                    <Upload className="w-5 h-5 mr-2" />
                    Choose File
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileInput}
                    />
                  </label>

                  <label className="inline-flex items-center px-6 py-3 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold hover:bg-[#93c54d] transition-colors cursor-pointer">
                    <Camera className="w-5 h-5 mr-2" />
                    Take Photo
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileInput}
                    />
                  </label>
                </div>

                <p className="text-sm text-gray-500 mt-4">
                  Supports JPG, PNG, HEIC up to 10MB
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="relative">
                  <img
                    src={uploadedImage}
                    alt="Uploaded equipment"
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  {analyzing && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
                      <div className="text-white text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent mx-auto mb-3"></div>
                        <p className="font-semibold">Analyzing image...</p>
                      </div>
                    </div>
                  )}
                </div>

                {!analyzing && (
                  <div className="space-y-6">
                    <div className="flex items-center space-x-3 mb-6">
                      <Globe className="w-7 h-7 text-[#0078AE]" />
                      <h3 className="text-2xl font-bold text-gray-900">
                        Analysis Complete
                      </h3>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Brand</span>
                        <span className="text-[#0078AE] font-semibold">Rheem</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Tonnage</span>
                        <span className="text-[#0078AE] font-semibold">3 Ton</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Model Number</span>
                        <span className="text-[#0078AE] font-semibold">RA1436AJINA</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Serial Number</span>
                        <span className="text-[#0078AE] font-semibold">M2117654321</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Manufacture Date</span>
                        <span className="text-[#0078AE] font-semibold">January 2018</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Confidence</span>
                        <span className="text-[#0078AE] font-semibold">78%</span>
                      </div>
                    </div>

                    {currentEventId && <ScanFeedbackWidget key={uploadedImage} eventId={currentEventId} />}
                  </div>
                )}

                <div className="flex flex-col gap-4 mt-6">
                  {sessionInfo && sessionInfo.scanCount === 1 && (
                    <button
                      onClick={() => setShowRegistrationModal(true)}
                      className="w-full flex items-center justify-center px-6 py-4 bg-gradient-to-r from-[#A4D65E] to-[#93c54d] text-gray-900 rounded-lg font-bold text-lg hover:shadow-lg transition-all"
                    >
                      <Save className="w-6 h-6 mr-2" />
                      Save This Report
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={handleCopyResults}
                      className="flex items-center justify-center px-6 py-3 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold hover:bg-[#93c54d] transition-colors"
                    >
                      <Copy className="w-5 h-5 mr-2" />
                      Copy Results
                    </button>
                    <button
                      className="flex items-center justify-center px-6 py-3 bg-gray-300 text-gray-600 rounded-lg font-semibold cursor-not-allowed"
                      disabled
                      title="Available in admin panel after email verification"
                    >
                      <Download className="w-5 h-5 mr-2" />
                      Download PDF
                    </button>
                  </div>

                  <DetailedAnalysis />

                  <button
                    onClick={() => {
                      setUploadedImage(null);
                      const isMobile = window.innerWidth < 768;
                      if (isMobile && uploadSectionRef.current) {
                        uploadSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      } else {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="w-full flex items-center justify-center px-6 py-3 border-2 border-[#0078AE] text-[#0078AE] rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                  >
                    <RefreshCw className="w-5 h-5 mr-2" />
                    Scan Another Image
                  </button>
                  <button
                    onClick={() => window.open('https://www.surveymonkey.com/r/MMHWW9S', '_blank')}
                    className="w-full flex items-center justify-center px-6 py-3 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold hover:bg-[#93c54d] transition-colors shadow-md"
                  >
                    <MessageSquare className="w-5 h-5 mr-2" />
                    Help Us Improve - Share Your Feedback
                  </button>
                </div>

                <div className="flex items-center justify-center mt-6 pt-6 border-t border-gray-200">
                  <img src="/p3_hvac_logo_blue.png" alt="P3" className="h-6 w-auto mr-2" />
                  <span className="text-sm text-gray-500">Powered by P3/HVAC Business Solutions</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <RegistrationRequiredModal
        isOpen={showRegistrationModal}
        onRegistrationComplete={handleRegistrationComplete}
        onCancel={handleRegistrationCancel}
        reportToken=""
        sessionToken=""
      />

      <LimitReachedModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
      />
    </div>
  );
}
