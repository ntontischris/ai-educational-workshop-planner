import React from 'react';
import type { Lesson } from '../types';

interface LessonTimelineProps {
  lessons: Lesson[];
}

const LessonTimeline: React.FC<LessonTimelineProps> = ({ lessons }) => {
  const handleNodeClick = (e: React.MouseEvent<HTMLAnchorElement>, index: number) => {
    e.preventDefault();
    const targetElement = document.getElementById(`lesson-card-${index}`);
    if (targetElement) {
        const yOffset = -20; // offset to not stick to the top
        const y = targetElement.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({top: y, behavior: 'smooth'});
    }
  };

  return (
    <div className="w-full overflow-x-auto pb-4">
      <div className="relative flex items-center justify-between min-w-max mx-auto px-4" style={{minWidth: `${lessons.length * 8}rem`}}>
        {/* The line */}
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] transform -translate-y-1/2 opacity-50"></div>
        
        {lessons.map((lesson, index) => (
          <div key={index} className="z-10 text-center">
            <a 
              href={`#lesson-card-${index}`}
              onClick={(e) => handleNodeClick(e, index)}
              className="group flex flex-col items-center focus:outline-none"
            >
              <div className="w-5 h-5 bg-slate-700 border-2 border-[#feb47b] rounded-full group-hover:bg-[#ff7e5f] group-hover:scale-125 transition-all duration-200"></div>
              <span className="mt-2 text-xs font-semibold text-gray-400 group-hover:text-white transition-colors duration-200">
                Μάθημα {lesson.arithmos_mathimatos}
              </span>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LessonTimeline;