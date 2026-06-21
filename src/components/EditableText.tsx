/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/display-name */
import React, { useRef, useEffect, useState } from 'react';
import { Bold, Italic, Type, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EditableTextProps {
  initialValue: string;
  onSave: (value: string) => void;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
}

export function EditableText({ initialValue, onSave, className = '', as = 'p' }: EditableTextProps) {
  const contentEditableRef = useRef<HTMLElement>(null);
  const [showToolbar, setShowToolbar] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (contentEditableRef.current && contentEditableRef.current.innerHTML !== initialValue) {
      contentEditableRef.current.innerHTML = initialValue;
    }
  }, [initialValue]);

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setToolbarPosition({
        top: rect.top - 50 + window.scrollY,
        left: rect.left + rect.width / 2 + window.scrollX,
      });
      setShowToolbar(true);
    } else {
      setShowToolbar(false);
    }
  };

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (contentEditableRef.current) {
      onSave(contentEditableRef.current.innerHTML);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    const newValue = e.target.innerHTML;
    if (newValue !== initialValue) {
      onSave(newValue);
    }
    // Delay hiding toolbar so clicks on buttons work
    setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.toString().length === 0) {
        setShowToolbar(false);
      }
    }, 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' && as !== 'p' && as !== 'div') {
      e.preventDefault();
      contentEditableRef.current?.blur();
    }
  };

  const Tag = as as any;

  return (
    <>
      {showToolbar && (
        <div
          className="fixed z-[100] flex items-center gap-1 bg-black/90 backdrop-blur-xl border border-white/20 p-1.5 rounded-lg shadow-2xl animate-in fade-in zoom-in duration-200"
          style={{
            top: `${toolbarPosition.top}px`,
            left: `${toolbarPosition.left}px`,
            transform: 'translateX(-50%)',
          }}
          onMouseDown={(e) => e.preventDefault()} // Prevent losing focus
        >
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 hover:bg-white/10 text-white"
            onClick={() => execCommand('bold')}
          >
            <Bold className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 hover:bg-white/10 text-white"
            onClick={() => execCommand('italic')}
          >
            <Italic className="w-4 h-4" />
          </Button>
          
          <div className="w-px h-4 bg-white/20 mx-1" />
          
          <div className="w-px h-4 bg-white/20 mx-1" />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-8 px-2 hover:bg-white/10 text-white text-xs gap-1"
              >
                <div className="flex items-center gap-1.5 opacity-80">
                  <span className="w-3 h-3 border border-white/40 flex items-center justify-center text-[8px] font-serif">A</span>
                  <ChevronDown className="w-3 h-3 opacity-50" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-black/90 border-white/20 backdrop-blur-xl text-white">
              {['Arial', 'Times New Roman', 'Georgia', 'Courier New', 'Verdana'].map((font) => (
                <DropdownMenuItem
                  key={font}
                  className="hover:bg-white/10 focus:bg-white/10 cursor-pointer text-xs"
                  style={{ fontFamily: font }}
                  onClick={() => execCommand('fontName', font)}
                >
                  {font}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-8 px-2 hover:bg-white/10 text-white text-xs gap-1"
              >
                <Type className="w-3.5 h-3.5" />
                <ChevronDown className="w-3 h-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-black/90 border-white/20 backdrop-blur-xl text-white">
              {[12, 14, 16, 18, 20, 24, 32, 48].map((size) => (
                <DropdownMenuItem
                  key={size}
                  className="hover:bg-white/10 focus:bg-white/10 cursor-pointer text-xs"
                  onClick={() => execCommand('fontSize', '7')} // execCommand fontSize is 1-7, we'll map or use css
                >
                  {size}px
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      <Tag
        ref={contentEditableRef}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleBlur}
        onMouseUp={handleMouseUp}
        onKeyDown={handleKeyDown}
        className={`outline-none cursor-text hover:bg-white/5 rounded px-1 -mx-1 transition-colors focus:bg-white/5 border border-transparent focus:border-violet-500/30 min-h-[1em] ${className}`}
      >
        {/* React will use dangerouslySetInnerHTML logic under the hood via ref or we can just leave it empty if we use useEffect */}
      </Tag>
    </>
  );
}
