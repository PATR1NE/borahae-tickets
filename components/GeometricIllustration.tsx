
type IllustrationType = 'circle' | 'wave' | 'moon';

interface GeometricIllustrationProps {
  type: IllustrationType;
}

export function GeometricIllustration({ type }: GeometricIllustrationProps) {
  switch (type) {
    case 'circle':
      return (
        <div className="w-32 h-32 rounded-full border-4 border-[#D31A38] flex items-center justify-center p-3">
          <div className="w-20 h-20 rounded-full border-2 border-white flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-[#D31A38]" />
          </div>
        </div>
      );

    case 'wave':
      return (
        <div className="relative w-48 h-40 shrink-0">
          <div className="absolute top-6 right-8 w-10 h-10 rounded-full bg-[#D31A38]" />

          <div className="absolute top-20 w-48 h-12 border-b-4 border-[#D31A38] rounded-[50%]" />

          <div className="absolute top-28 w-48 h-12 border-t-4 border-white rounded-[50%]" />
        </div>
      );

    case 'moon':
      return (
        <div className="w-32 h-32 border-2 border-white flex items-center justify-center p-2">
          <div className="w-24 h-24 bg-[#D31A38] rounded-full flex items-center justify-center overflow-hidden relative shadow-inner">
            {/* Efeito de lua minguante/crescente */}
            <div className="absolute w-20 h-20 bg-[#121212] rounded-full -left-6 -top-2" />
          </div>
        </div>
      );

    default:
      return null;
  }
}
