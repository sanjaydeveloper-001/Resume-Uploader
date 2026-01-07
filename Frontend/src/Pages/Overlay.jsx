import { Upload } from 'lucide-react';

function Overlay() {
  return (
    <div className="fixed inset-0 bg-blue-500/60 z-50 flex items-center justify-center pointer-events-none">
      <div className="relative w-full h-full flex items-center justify-center">
        {/* Corner Brackets */}
        {/* Top Left */}
        <div className="absolute top-10 left-10 w-35 h-35">
          <div className="absolute top-0 left-0 w-full h-4 rounded-xl bg-white"></div>
          <div className="absolute top-0 left-0 w-4 rounded-xl h-full bg-white"></div>
        </div>
        
        {/* Top Right */}
        <div className="absolute top-10 right-10 w-35 h-35">
          <div className="absolute top-0 right-0 w-full h-4 rounded-xl bg-white"></div>
          <div className="absolute top-0 right-0 w-4 rounded-xl h-full bg-white"></div>
        </div>
        
        {/* Bottom Left */}
        <div className="absolute bottom-10 left-10 w-35 h-35">
          <div className="absolute bottom-0 left-0 w-full h-4 rounded-xl bg-white"></div>
          <div className="absolute bottom-0 left-0 w-4 rounded-xl h-full bg-white"></div>
        </div>
        
        {/* Bottom Right */}
        <div className="absolute bottom-10 right-10 w-35 h-35">
          <div className="absolute bottom-0 right-0 w-full h-4 rounded-xl bg-white"></div>
          <div className="absolute bottom-0 right-0 w-4 rounded-xl h-full bg-white"></div>
        </div>

        {/* Center Content */}
        <div className="text-center">
          <p className="text-white text-5xl lg:text-[80px] font-bold mb-2">Drop file anywhere</p>
        </div>
      </div>
    </div>
  );
}

export default Overlay;