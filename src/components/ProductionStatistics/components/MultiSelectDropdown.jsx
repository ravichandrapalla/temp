import { ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useState } from 'react';

const MultiSelectDropdown = ({ options, status, setOpen, selectedOption = [], setOption, label }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest('.relative.inline-block')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className='relative w-[70%]'>
      <div className='bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-md flex items-center justify-between w-full' onClick={() => setOpen(!status)}>
        <span>
          {selectedOption.length > 0 ? selectedOption.join(", ") : label}
        </span>
        {status ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </div>
      {status && (
        <div className='absolute z-10 mt-4 bg-white border border-gray-300 shadow-md rounded-md w-full'>
          <ul className='flex flex-col items-start justify-start w-full gap-3 p-1'>
            {options.map((item, ind) => (
              <li key={ind} onClick={() => setOption(item)} className="py-1 px-2 hover:bg-gray-100 cursor-pointer font-semibold flex items-start justify-start w-full overflow-hidden">
                <input type="checkbox" checked={selectedOption.includes(item)} className="pr-5 w-5" readOnly />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
export default MultiSelectDropdown