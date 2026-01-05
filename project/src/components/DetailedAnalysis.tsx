import { CheckCircle } from 'lucide-react';

interface DetailedAnalysisData {
  raw_extracted_text?: string;
  brand_identification?: {
    brand: string;
    oem: string;
    explanation: string;
  };
  model_number_decoding?: {
    model_number: string;
    decoded_fields: {
      series?: string;
      cabinet?: string;
      tonnage?: number;
      btu?: number;
      refrigerant?: string;
      application?: string;
      approx_displacement_m3h?: number;
      capacity?: string;
      approx_capacity?: string;
    };
    explanation: string;
  };
  serial_number_decoding?: {
    serial_number: string;
    decoded_fields: {
      year?: number;
      week?: number;
      month?: number;
      plant_code?: string;
      full_date_estimate?: string;
      sequence_number?: string;
    };
    explanation: string;
  };
  manufacturing_date_analysis?: {
    manufacturing_date: string;
    confidence: number;
    explanation: string;
  };
  summary_table?: string;
  walkthrough?: string;
  issues?: string;
  how_to_verify?: string;
  request_more_images?: string;
}

interface DetailedAnalysisProps {
  scan?: DetailedAnalysisData;
  hidePremiumBadge?: boolean;
}

export default function DetailedAnalysis({
  scan,
  hidePremiumBadge = false,
}: DetailedAnalysisProps) {
  if (!scan) {
    return (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          Detailed Analysis
        </h3>
        <div className="border border-gray-200 rounded-lg p-6 text-gray-500">
          No detailed analysis available.
        </div>
      </div>
    );
  }

  const Section = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <>
      <div className="flex items-start gap-3">
        <CheckCircle className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" />
        <div className="flex-1 space-y-3">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {children}
        </div>
      </div>
      <hr className="border-gray-200" />
    </>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          Detailed Analysis
        </h3>
        {!hidePremiumBadge && (
          <span className="px-2 py-0.5 text-xs font-bold bg-yellow-400 rounded">
            Premium
          </span>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
        {scan.summary_table && (
          <Section title="Summary">
            <pre className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm font-mono whitespace-pre-wrap text-gray-700">
              {scan.summary_table}
            </pre>
          </Section>
        )}

        {scan.walkthrough && (
          <Section title="Analysis Walkthrough">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {scan.walkthrough}
            </p>
          </Section>
        )}

        {scan.raw_extracted_text && (
          <Section title="Raw Extracted Text">
            <pre className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm font-mono whitespace-pre-wrap text-gray-700">
              {scan.raw_extracted_text}
            </pre>
          </Section>
        )}

        {scan.brand_identification && (
          <Section title="Brand Identification">
            <p className="text-sm">
              <strong>Brand:</strong>{' '}
              <span className="text-[#0078AE]">
                {scan.brand_identification.brand}
              </span>
            </p>
            <p className="text-sm">
              <strong>OEM:</strong>{' '}
              <span className="text-[#0078AE]">
                {scan.brand_identification.oem}
              </span>
            </p>
            <p className="text-sm whitespace-pre-wrap">
              <strong>Explanation:</strong>{' '}
              {scan.brand_identification.explanation}
            </p>
          </Section>
        )}

        {scan.model_number_decoding && (
          <Section title="Model Number Decoding">
            <p className="text-sm font-mono text-[#0078AE]">
              {scan.model_number_decoding.model_number}
            </p>

            <div className="ml-4 space-y-1 text-sm">
              {Object.entries(scan.model_number_decoding.decoded_fields).map(
                ([key, value]) =>
                  value != null && (
                    <p key={key}>
                      <strong>{key.replace(/_/g, ' ')}:</strong>{' '}
                      <span className="text-[#0078AE]">{String(value)}</span>
                    </p>
                  )
              )}
            </div>

            <p className="text-sm whitespace-pre-wrap">
              <strong>Explanation:</strong>{' '}
              {scan.model_number_decoding.explanation}
            </p>
          </Section>
        )}

        {scan.serial_number_decoding && (
          <Section title="Serial Number Decoding">
            <p className="text-sm font-mono text-[#0078AE]">
              {scan.serial_number_decoding.serial_number}
            </p>

            <div className="ml-4 space-y-1 text-sm">
              {Object.entries(scan.serial_number_decoding.decoded_fields).map(
                ([key, value]) =>
                  value != null && (
                    <p key={key}>
                      <strong>{key.replace(/_/g, ' ')}:</strong>{' '}
                      <span className="text-[#0078AE]">{String(value)}</span>
                    </p>
                  )
              )}
            </div>

            <p className="text-sm whitespace-pre-wrap">
              <strong>Explanation:</strong>{' '}
              {scan.serial_number_decoding.explanation}
            </p>
          </Section>
        )}

        {scan.manufacturing_date_analysis && (
          <Section title="Manufacturing Date Confidence">
            <p className="text-sm">
              <strong>Date:</strong>{' '}
              <span className="text-[#0078AE]">
                {scan.manufacturing_date_analysis.manufacturing_date}
              </span>
            </p>
            <p className="text-sm">
              <strong>Confidence:</strong>{' '}
              {(scan.manufacturing_date_analysis.confidence * 100).toFixed(0)}%
            </p>
            <p className="text-sm whitespace-pre-wrap">
              <strong>Explanation:</strong>{' '}
              {scan.manufacturing_date_analysis.explanation}
            </p>
          </Section>
        )}

        {scan.issues && (
          <Section title="Issues & Notes">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm whitespace-pre-wrap">
              {scan.issues}
            </div>
          </Section>
        )}

        {scan.how_to_verify && (
          <Section title="How to Verify">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm whitespace-pre-wrap">
              {scan.how_to_verify}
            </div>
          </Section>
        )}

        {scan.request_more_images && (
          <Section title="Request Additional Images">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm whitespace-pre-wrap">
              {scan.request_more_images}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
