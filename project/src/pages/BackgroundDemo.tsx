import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HeroSectionProps {
  optionNumber: number;
  optionName: string;
  backgroundClass: string;
  children?: React.ReactNode;
}

function HeroSection({ optionNumber, optionName, backgroundClass, children }: HeroSectionProps) {
  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="bg-white py-4 px-4 border-b border-gray-200">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-xl font-bold text-gray-900">
            Option {optionNumber}: {optionName}
          </h3>
        </div>
      </div>

      <section className={`relative flex-1 ${backgroundClass}`}>
        {children}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <h1 className="text-4xl sm:text-5xl font-bold mb-4 text-white">P3 ID Pro</h1>
              <p className="text-xl text-blue-100 max-w-3xl">
                The fastest way to identify HVAC equipment in the field.
                <br />
                Simply snap a photo and let our AI do the rest.
              </p>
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
    </div>
  );
}

export default function BackgroundDemo() {
  return (
    <div>
      <div className="bg-gray-50 py-8 px-4 border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <Link
            to="/idpro"
            className="inline-flex items-center text-[#0078AE] hover:text-[#006494] font-semibold mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to P3 ID Pro
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            P3 ID Pro - Background Style Options
          </h1>
          <p className="text-gray-600">
            Scroll down to compare different AI-themed background styles for the hero section
          </p>
        </div>
      </div>

      <HeroSection
        optionNumber={1}
        optionName="Animated Gradient Mesh"
        backgroundClass="animated-gradient-mesh"
      >
        <style>{`
          @keyframes gradientShift {
            0% {
              background-position: 0% 50%;
            }
            50% {
              background-position: 100% 50%;
            }
            100% {
              background-position: 0% 50%;
            }
          }

          .animated-gradient-mesh {
            background: linear-gradient(135deg, #0078AE, #006494, #005580, #0078AE, #008BC7);
            background-size: 400% 400%;
            animation: gradientShift 15s ease infinite;
          }
        `}</style>
      </HeroSection>

      <HeroSection
        optionNumber={2}
        optionName="Geometric Pattern Overlay"
        backgroundClass="geometric-pattern"
      >
        <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hexagons" x="0" y="0" width="100" height="87" patternUnits="userSpaceOnUse">
              <polygon points="50,1 93,25 93,74 50,98 7,74 7,25" fill="none" stroke="white" strokeWidth="2"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hexagons)" />
        </svg>
        <style>{`
          .geometric-pattern {
            background: linear-gradient(135deg, #0078AE, #006494);
          }
        `}</style>
      </HeroSection>

      <HeroSection
        optionNumber={3}
        optionName="Floating Particles"
        backgroundClass="floating-particles"
      >
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${15 + Math.random() * 10}s`,
              }}
            />
          ))}
        </div>
        <style>{`
          .floating-particles {
            background: linear-gradient(135deg, #0078AE, #006494);
          }

          @keyframes float {
            0%, 100% {
              transform: translate(0, 0) scale(1);
              opacity: 0.3;
            }
            50% {
              transform: translate(30px, -30px) scale(1.2);
              opacity: 0.6;
            }
          }

          .particle {
            position: absolute;
            width: 8px;
            height: 8px;
            background: white;
            border-radius: 50%;
            animation: float linear infinite;
          }
        `}</style>
      </HeroSection>

      <HeroSection
        optionNumber={4}
        optionName="Neural Network Lines"
        backgroundClass="neural-network"
      >
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          {[...Array(12)].map((_, i) => {
            const x = (i % 4) * 25 + 10;
            const y = Math.floor(i / 4) * 33 + 15;
            return (
              <g key={i}>
                <circle cx={`${x}%`} cy={`${y}%`} r="4" fill="white" filter="url(#glow)">
                  <animate
                    attributeName="opacity"
                    values="0.3;1;0.3"
                    dur={`${3 + Math.random() * 2}s`}
                    repeatCount="indefinite"
                  />
                </circle>
                {i % 4 < 3 && (
                  <line
                    x1={`${x}%`}
                    y1={`${y}%`}
                    x2={`${x + 25}%`}
                    y2={`${y}%`}
                    stroke="white"
                    strokeWidth="1"
                    opacity="0.5"
                  />
                )}
                {i < 8 && (
                  <line
                    x1={`${x}%`}
                    y1={`${y}%`}
                    x2={`${x}%`}
                    y2={`${y + 33}%`}
                    stroke="white"
                    strokeWidth="1"
                    opacity="0.5"
                  />
                )}
              </g>
            );
          })}
        </svg>
        <style>{`
          .neural-network {
            background: linear-gradient(135deg, #0078AE, #006494);
          }
        `}</style>
      </HeroSection>

      <HeroSection
        optionNumber={5}
        optionName="Grid with Glow Effects"
        backgroundClass="grid-glow"
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="grid-pattern"></div>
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
        <style>{`
          .grid-glow {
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
      </HeroSection>

      <HeroSection
        optionNumber={6}
        optionName="Wave Animations"
        backgroundClass="wave-animations"
      >
        <div className="absolute inset-0 overflow-hidden">
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" viewBox="0 0 1440 800">
            <path
              className="wave wave-1"
              fill="rgba(255, 255, 255, 0.1)"
              d="M0,400 C480,450 960,350 1440,400 L1440,800 L0,800 Z"
            >
              <animate
                attributeName="d"
                values="M0,400 C480,450 960,350 1440,400 L1440,800 L0,800 Z;
                        M0,400 C480,350 960,450 1440,400 L1440,800 L0,800 Z;
                        M0,400 C480,450 960,350 1440,400 L1440,800 L0,800 Z"
                dur="10s"
                repeatCount="indefinite"
              />
            </path>
            <path
              className="wave wave-2"
              fill="rgba(255, 255, 255, 0.05)"
              d="M0,500 C480,550 960,450 1440,500 L1440,800 L0,800 Z"
            >
              <animate
                attributeName="d"
                values="M0,500 C480,550 960,450 1440,500 L1440,800 L0,800 Z;
                        M0,500 C480,450 960,550 1440,500 L1440,800 L0,800 Z;
                        M0,500 C480,550 960,450 1440,500 L1440,800 L0,800 Z"
                dur="8s"
                repeatCount="indefinite"
              />
            </path>
          </svg>
        </div>
        <style>{`
          .wave-animations {
            background: linear-gradient(135deg, #0078AE, #006494);
          }
        `}</style>
      </HeroSection>

      <HeroSection
        optionNumber={7}
        optionName="Data Visualization Elements"
        backgroundClass="data-viz"
      >
        <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
          <g className="chart-bars">
            {[30, 60, 45, 75, 50, 85, 40, 70].map((height, i) => (
              <rect
                key={i}
                x={i * 12.5 + 2}
                y={100 - height}
                width="8"
                height={height}
                fill="white"
                opacity="0.6"
              >
                <animate
                  attributeName="height"
                  values={`${height};${height * 1.2};${height}`}
                  dur={`${2 + Math.random() * 2}s`}
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="y"
                  values={`${100 - height};${100 - height * 1.2};${100 - height}`}
                  dur={`${2 + Math.random() * 2}s`}
                  repeatCount="indefinite"
                />
              </rect>
            ))}
          </g>

          <polyline
            points="10,80 30,60 50,70 70,40 90,50"
            fill="none"
            stroke="white"
            strokeWidth="2"
            opacity="0.4"
            transform="translate(0, 20) scale(1.5)"
          >
            <animate
              attributeName="stroke-dasharray"
              values="0,100;100,0"
              dur="3s"
              repeatCount="indefinite"
            />
          </polyline>

          {[...Array(6)].map((_, i) => (
            <g key={i} transform={`translate(${i * 15 + 5}, 60)`}>
              <circle cx="0" cy="0" r="3" fill="white" opacity="0.5">
                <animate
                  attributeName="r"
                  values="3;5;3"
                  dur="2s"
                  repeatCount="indefinite"
                  begin={`${i * 0.3}s`}
                />
              </circle>
            </g>
          ))}
        </svg>
        <style>{`
          .data-viz {
            background: linear-gradient(135deg, #0078AE, #006494);
          }
        `}</style>
      </HeroSection>
    </div>
  );
}
