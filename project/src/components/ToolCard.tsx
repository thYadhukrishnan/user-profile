import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';

interface ToolCardProps {
  title: string;
  description: string;
  link?: string;
  comingSoon?: boolean;
  icon?: React.ReactNode;
}

export default function ToolCard({ title, description, link, comingSoon, icon }: ToolCardProps) {
  const CardContent = () => (
    <div className="h-full bg-white rounded-xl border-2 border-gray-200 hover:border-[#0078AE] transition-all duration-300 p-6 flex flex-col group hover:shadow-xl">
      <div className="mb-4">
        {comingSoon ? (
          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Clock className="w-6 h-6 text-gray-400" />
          </div>
        ) : (
          <div className="w-12 h-12 bg-gradient-to-br from-[#0078AE] to-[#006494] rounded-lg flex items-center justify-center">
            {icon || <div className="w-6 h-6 bg-white rounded" />}
          </div>
        )}
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-4 flex-grow">{description}</p>

      {comingSoon ? (
        <div className="inline-flex items-center text-gray-400 font-medium">
          <span>Coming Soon</span>
        </div>
      ) : (
        <div className="inline-flex items-center text-[#0078AE] font-medium group-hover:text-[#006494] transition-colors">
          <span>Open Tool</span>
          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </div>
      )}
    </div>
  );

  if (comingSoon || !link) {
    return (
      <div className="cursor-default">
        <CardContent />
      </div>
    );
  }

  return (
    <Link to={link} className="block h-full">
      <CardContent />
    </Link>
  );
}
