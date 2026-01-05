import { useState, useRef, useEffect } from 'react';
import { Users, Clock, ThumbsUp, Zap, Target, ShieldCheck, Camera, Upload, Image as ImageIcon, Globe, Copy, RefreshCw, MessageSquare, Save, AlertCircle, Sparkles, ChevronDown, CheckCircle } from 'lucide-react';
import ScanFeedbackWidget from '../components/ScanFeedbackWidget';
import DetailedAnalysis from '../components/DetailedAnalysis';
import LimitReachedModal from '../components/LimitReachedModal';
import RegistrationRequiredModal from '../components/RegistrationRequiredModal';
import { getOrCreateSession, recordScanEvent, SessionInfo } from '../lib/sessionManager';
import { uploadImageAndCreateAsset } from '../lib/imageUploadService';

const EDGE_FUNCTION_URL = 'https://wyqwmorvfjcejzmndaap.supabase.co/functions/v1/hvac-analyse-idpro';

interface AnalysisSummary {
  brand: string;
  oem: string;
  equipment_type: string;
  equipment_subtype: string;
  model_number: string;
  serial_number: string;
  tonnage: number;
  capacity_btu: number;
  refrigerant: string;
  electrical_specs: string;
  manufacturing_date: string;
  manufacturing_date_confidence: number;
  overall_confidence: number;
  is_valid_hvac_plate: boolean;
  image_quality: string;
  error_reason: string | null;
}

interface AnalysisDetailedManual {
  title: string;
  url: string;
}

interface AnalysisDetailed {
  raw_extracted_text: string;
  why_this_is_the_correct_model: string;
  programming_instructions: string;
  installer_setup_advanced_settings: string;
  manuals: AnalysisDetailedManual[];
  notes: string;
}

interface AnalysisResult {
  success: boolean;
  summary: AnalysisSummary;
  detailed_analysis: AnalysisDetailed;
}

export default function IDPro() {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [showDetailedAnalysis, setShowDetailedAnalysis] = useState(false);
  const [showCopyToast, setShowCopyToast] = useState(false);
  const [currentEventId, setCurrentEventId] = useState<number | null>(null);
  const [currentImageFile, setCurrentImageFile] = useState<File | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadSuccess, setImageUploadSuccess] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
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

    setAnalysisResult(null);
    setAnalysisError(null);
    setImageUploadError(null);
    setImageUploadSuccess(false);
    setCurrentImageFile(file);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target?.result as string;
      setUploadedImage(imageData);
      setAnalyzing(true);

      try {
        const base64Data = imageData.split(',')[1];

        const response = await fetch(EDGE_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
             Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            imageBase64: base64Data,
            mimeType: file.type,
            prompt_id: 'pmpt_693a9c05aca08197900f1dbc8af0407c0bcb7aaa9034a5f0',
            prompt_version: '3'
          })
        });

        if (!response.ok) {
          throw new Error(`Analysis failed: ${response.status}`);
        }

        const result: AnalysisResult = await response.json();
        setAnalysisResult(result);

        const reportData = {
          brand: result.summary.brand,
          tonnage: result.summary.tonnage ? `${result.summary.tonnage} Ton` : 'Unknown',
          modelNumber: result.summary.model_number,
          serialNumber: result.summary.serial_number,
          manufactureDate: result.summary.manufacturing_date,
          confidence: `${Math.round(result.summary.overall_confidence * 100)}%`,
          equipmentType: result.summary.equipment_type?.toLowerCase() || 'hvac'
        };

        const eventId = await recordScanEvent(sessionInfo.sessionId, {
          ...reportData,
          result_summary_json: result.summary,
          result_detail_json: result.detailed_analysis
        } as never, sessionInfo.userId);

        if (eventId) {
          setCurrentEventId(eventId);

          setImageUploading(true);
          try {
            console.log('[IDPro] Starting image upload...', { eventId, fileName: file.name });
            const uploadResult = await uploadImageAndCreateAsset(file, eventId);

            if (uploadResult.success) {
              console.log('[IDPro] Image upload successful:', uploadResult);
              setImageUploadSuccess(true);
            } else {
              console.error('[IDPro] Image upload failed:', uploadResult.error);
              setImageUploadError(uploadResult.error || 'Failed to upload image');
            }
          } catch (uploadErr) {
            console.error('[IDPro] Image upload error:', uploadErr);
            setImageUploadError(uploadErr instanceof Error ? uploadErr.message : 'Failed to upload image');
          } finally {
            setImageUploading(false);
          }
        }

        await loadSession();
      } catch (err) {
        console.error('Analysis error:', err);
        setAnalysisError(err instanceof Error ? err.message : 'Analysis failed. Please try again.');
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFile = async (file: File) => {
    if (!sessionInfo) return;

    if (sessionInfo.isRegistered) {
      if (sessionInfo.scansRemaining <= 0) {
        setShowLimitModal(true);
        return;
      }
      processFile(file);
    } else {
      if (sessionInfo.scanCount >= 1) {
        setPendingFile(file);
        setShowRegistrationModal(true);
        return;
      }
      processFile(file);
    }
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

  const handleSaveReport = () => {
    setShowRegistrationModal(true);
  };

  const handleCopyResults = () => {
    if (!analysisResult) return;
    const s = analysisResult.summary;
    const resultsText = `Brand: ${s.brand || 'Unknown'}
Equipment Type: ${s.equipment_type || 'Unknown'}
Model Number: ${s.model_number || 'Unknown'}
Serial Number: ${s.serial_number || 'Unknown'}
Tonnage: ${s.tonnage ? `${s.tonnage} Ton` : 'Unknown'}
Capacity: ${s.capacity_btu ? `${s.capacity_btu.toLocaleString()} BTU` : 'Unknown'}
Refrigerant: ${s.refrigerant || 'Unknown'}
Manufacture Date: ${s.manufacturing_date || 'Unknown'}
Confidence: ${Math.round(s.overall_confidence * 100)}%`;
    navigator.clipboard.writeText(resultsText);
    setShowCopyToast(true);
    setTimeout(() => setShowCopyToast(false), 3000);
  };

  return (
    <div>
      <style>{`
        .grid-glow-hero {
          background: linear-gradient(135deg, #0078AE, #006494);
        }

        .grid-pattern {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
          background-size: 50px 50px;
        }

        @keyframes glow {
          0%, 100% {
            opacity: 0;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.5);
          }
        }

        .glow-point {
          position: absolute;
          width: 20px;
          height: 20px;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, transparent 70%);
          border-radius: 50%;
          animation: glow 3s ease-in-out infinite;
        }
      `}</style>

      <section className="relative grid-glow-hero text-white py-16 overflow-hidden">
        <div className="grid-pattern"></div>
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="glow-point"
              style={{
                left: `${(i % 5) * 20 + 10}%`,
                top: `${Math.floor(i / 5) * 33 + 16}%`,
                animationDelay: `${Math.random() * 5}s`,
              }}
            />
          ))}
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <h1 className="text-4xl sm:text-5xl font-bold mb-4">P3 ID Pro</h1>
              <p className="text-xl text-blue-100 max-w-3xl">
                The fastest way to identify HVAC equipment in the field.
                <br />
                Simply snap a photo and let our AI do the rest.
              </p>
              {sessionInfo && (
                <div className="mt-4">
                  <span className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white font-medium">
                    {sessionInfo.isRegistered
                      ? `${sessionInfo.scansRemaining} free scan${sessionInfo.scansRemaining !== 1 ? 's' : ''} remaining`
                      : '10 free scans available'}
                  </span>
                </div>
              )}
            </div>
            <div className="flex-shrink-0 w-full md:w-auto md:max-w-md">
              <img
                src="/idpro-topimage.png"
                alt="P3 ID Pro equipment analysis"
                className="w-full h-auto max-h-64 object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      </section>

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

                {!analyzing && analysisError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                    <div className="flex items-start space-x-3">
                      <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
                      <div>
                        <h3 className="text-lg font-semibold text-red-800 mb-2">Analysis Failed</h3>
                        <p className="text-red-700">{analysisError}</p>
                        <button
                          onClick={() => {
                            setUploadedImage(null);
                            setAnalysisError(null);
                          }}
                          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Try Again
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {!analyzing && analysisResult && (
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
                        <span className="text-[#0078AE] font-semibold">{analysisResult.summary.brand || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Equipment Type</span>
                        <span className="text-[#0078AE] font-semibold">{analysisResult.summary.equipment_type || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Model Number</span>
                        <span className="text-[#0078AE] font-semibold">{analysisResult.summary.model_number || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Serial Number</span>
                        <span className="text-[#0078AE] font-semibold">{analysisResult.summary.serial_number || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Tonnage</span>
                        <span className="text-[#0078AE] font-semibold">{analysisResult.summary.tonnage ? `${analysisResult.summary.tonnage} Ton` : 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Capacity</span>
                        <span className="text-[#0078AE] font-semibold">{analysisResult.summary.capacity_btu ? `${analysisResult.summary.capacity_btu.toLocaleString()} BTU` : 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Refrigerant</span>
                        <span className="text-[#0078AE] font-semibold">{analysisResult.summary.refrigerant || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Manufacture Date</span>
                        <span className="text-[#0078AE] font-semibold">{analysisResult.summary.manufacturing_date || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-gray-200">
                        <span className="text-gray-900 font-medium">Confidence</span>
                        <span className="text-[#0078AE] font-semibold">{Math.round(analysisResult.summary.overall_confidence * 100)}%</span>
                      </div>
                    </div>

                  </div>
                )}

                <div className="flex flex-col gap-4 mt-6">
                  {imageUploading && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent"></div>
                      <span className="text-blue-800 font-medium">Uploading image to storage...</span>
                    </div>
                  )}

                  {imageUploadSuccess && !imageUploading && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-green-800 font-medium">Image uploaded successfully</span>
                    </div>
                  )}

                  {imageUploadError && !imageUploading && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-orange-800 font-medium">Image upload failed</p>
                          <p className="text-orange-700 text-sm mt-1">Your scan data was saved, but the image couldn't be uploaded. You can still view your results.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {sessionInfo && !sessionInfo.isRegistered && sessionInfo.scanCount >= 1 && analysisResult && (
                    <button
                      onClick={handleSaveReport}
                      className="w-full flex items-center justify-center px-6 py-4 bg-[#A4D65E] text-gray-900 rounded-lg font-bold text-lg hover:bg-[#93c54d] transition-all"
                    >
                      <Save className="w-6 h-6 mr-2" />
                      Save This Report
                    </button>
                  )}

                  {analysisResult && currentEventId && <ScanFeedbackWidget key={uploadedImage} eventId={currentEventId} />}

                  {analysisResult && (
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={handleCopyResults}
                        className="flex items-center justify-center px-6 py-3 bg-[#0078AE] text-white rounded-lg font-semibold hover:bg-[#006494] transition-colors"
                      >
                        <Copy className="w-5 h-5 mr-2" />
                        Copy Results
                      </button>
                      <button
                        onClick={() => window.open('https://www.surveymonkey.com/r/MMHWW9S', '_blank')}
                        className="flex items-center justify-center px-6 py-3 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold hover:bg-[#93c54d] transition-colors"
                      >
                        <MessageSquare className="w-5 h-5 mr-2" />
                        Share Feedback
                      </button>
                    </div>
                  )}

                  {analysisResult && (
                    <div>
                      <button
                        onClick={() => setShowDetailedAnalysis(!showDetailedAnalysis)}
                        className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-[#4169E1] text-white rounded-lg font-semibold hover:bg-[#3454B4] transition-colors relative"
                      >
                        <Sparkles className="w-5 h-5" />
                        <span>See Detailed Analysis</span>
                        <ChevronDown className={`w-5 h-5 transition-transform ${showDetailedAnalysis ? 'rotate-180' : ''}`} />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#FFD700] text-gray-900 text-xs font-bold rounded uppercase">
                          Premium
                        </span>
                      </button>

                      {showDetailedAnalysis && (
                        <div className="mt-4">
                          <DetailedAnalysis
                            summary={analysisResult.summary}
                            detailedAnalysis={analysisResult.detailed_analysis}
                            hidePremiumBadge={true}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setUploadedImage(null);
                      setAnalysisResult(null);
                      setAnalysisError(null);
                      setCurrentImageFile(null);
                      setImageUploadSuccess(false);
                      setImageUploadError(null);
                      setImageUploading(false);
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

      <section className="py-16" style={{ backgroundColor: '#EEF7FC' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Fast, accurate, and secure HVAC equipment identification powered by AI
            </p>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-4 max-w-6xl mx-auto">
            <div className="flex flex-col items-center relative">
              <img
                src="/step1.png"
                alt="Step 1: Capture Image"
                className="w-52 h-52 object-contain mb-6"
              />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Capture Image</h3>
              <p className="text-gray-600 text-center text-sm max-w-[200px]">
                Take a clear photo of the HVAC equipment nameplate
              </p>
            </div>

            <div className="flex flex-col items-center relative">
              <img
                src="/step2.png"
                alt="Step 2: Easy Upload"
                className="w-52 h-52 object-contain mb-6"
              />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Easy Upload</h3>
              <p className="text-gray-600 text-center text-sm max-w-[200px]">
                Upload the photo using our simple interface
              </p>
            </div>

            <div className="flex flex-col items-center relative">
              <img
                src="/step3.png"
                alt="Step 3: AI Extraction"
                className="w-52 h-52 object-contain mb-6"
              />
              <h3 className="text-xl font-bold text-gray-900 mb-2">AI Extraction</h3>
              <p className="text-gray-600 text-center text-sm max-w-[200px]">
                Our AI analyzes the image and extracts key information
              </p>
            </div>

            <div className="flex flex-col items-center">
              <img
                src="/step4.png"
                alt="Step 4: Receive Results"
                className="w-52 h-52 object-contain mb-6"
              />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Receive Results</h3>
              <p className="text-gray-600 text-center text-sm max-w-[200px]">
                Get detailed results including brand, model, serial, and more
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              Key Features of P3 ID Pro
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Fast, accurate, and secure HVAC equipment identification powered by AI
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <div className="bg-blue-50 rounded-2xl p-8 flex flex-col items-center text-center hover:shadow-lg transition-shadow">
              <div className="w-24 h-24 bg-[#0078AE] rounded-full flex items-center justify-center mb-6">
                <Zap className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Instant Recognition
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                Advanced AI analyzes photos in seconds to identify brand, model, serial number, and tonnage.
              </p>
            </div>

            <div className="bg-green-50 rounded-2xl p-8 flex flex-col items-center text-center hover:shadow-lg transition-shadow">
              <div className="w-24 h-24 bg-[#A4D65E] rounded-full flex items-center justify-center mb-6">
                <Target className="w-12 h-12 text-gray-900" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                High Accuracy
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                Our AI model is trained on thousands of HVAC units, delivering reliable results you can trust.
              </p>
            </div>

            <div className="bg-blue-50 rounded-2xl p-8 flex flex-col items-center text-center hover:shadow-lg transition-shadow">
              <div className="w-24 h-24 bg-[#0078AE] rounded-full flex items-center justify-center mb-6">
                <Clock className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Save Time
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                No more squinting at faded nameplates or searching through manuals. Get the info you need instantly.
              </p>
            </div>

            <div className="bg-green-50 rounded-2xl p-8 flex flex-col items-center text-center hover:shadow-lg transition-shadow">
              <div className="w-24 h-24 bg-[#A4D65E] rounded-full flex items-center justify-center mb-6">
                <ShieldCheck className="w-12 h-12 text-gray-900" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Secure & Private
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                Your photos and data are processed securely and never shared with third parties.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16" style={{ backgroundColor: '#EEF7FC' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              Trusted by HVAC Professionals
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Join thousands of technicians saving time in the field
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <div className="bg-white rounded-2xl p-8 flex flex-col items-center text-center hover:shadow-xl transition-all duration-300 shadow-md">
              <Zap className="w-16 h-16 text-[#0078AE] mb-4" />
              <div className="text-5xl md:text-6xl font-bold text-[#0078AE] mb-2">
                25,000+
              </div>
              <p className="text-sm text-gray-600 font-medium">
                Scans Completed
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 flex flex-col items-center text-center hover:shadow-xl transition-all duration-300 shadow-md">
              <Users className="w-16 h-16 text-[#A4D65E] mb-4" />
              <div className="text-5xl md:text-6xl font-bold text-[#0078AE] mb-2">
                3,200+
              </div>
              <p className="text-sm text-gray-600 font-medium">
                Active HVAC Professionals
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 flex flex-col items-center text-center hover:shadow-xl transition-all duration-300 shadow-md">
              <Clock className="w-16 h-16 text-[#0078AE] mb-4" />
              <div className="text-5xl md:text-6xl font-bold text-[#0078AE] mb-2">
                417
              </div>
              <p className="text-sm text-gray-600 font-medium">
                Hours Saved This Month
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 flex flex-col items-center text-center hover:shadow-xl transition-all duration-300 shadow-md">
              <ThumbsUp className="w-16 h-16 text-[#A4D65E] mb-4" />
              <div className="text-5xl md:text-6xl font-bold text-[#0078AE] mb-2">
                94%
              </div>
              <p className="text-sm text-gray-600 font-medium">
                Positive Feedback Rate
              </p>
            </div>
          </div>
        </div>
      </section>

      <RegistrationRequiredModal
        isOpen={showRegistrationModal}
        onRegistrationComplete={handleRegistrationComplete}
        onCancel={handleRegistrationCancel}
        reportToken=""
        sessionToken={sessionInfo?.sessionId || ''}
        sessionDbId={sessionInfo?.sessionDbId}
      />

      <LimitReachedModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
      />

      {showCopyToast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
          <div className="bg-gray-900 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <span className="font-medium">Results copied to clipboard!</span>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translate(-50%, 1rem); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}
