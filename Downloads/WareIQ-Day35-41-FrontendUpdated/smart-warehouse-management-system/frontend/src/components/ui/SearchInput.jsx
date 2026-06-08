import React, { forwardRef } from 'react';
import { Search } from 'lucide-react';

const SearchInput = forwardRef(({ value, onChange, placeholder = "Search..." }, ref) => {
  return (
    <div className="relative group">
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-primary transition-colors" size={18} />
      <input 
        ref={ref}
        type="text" 
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="pl-11 pr-4 py-2.5 bg-background border border-border focus:border-primary/30 focus:ring-4 focus:ring-primary/5 rounded-xl transition-all w-full text-sm text-text-primary outline-none"
      />
    </div>
  );
});

export default SearchInput;
