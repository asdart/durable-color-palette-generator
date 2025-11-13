"use client";

import { useEffect, useState } from "react";
import { X, Save, Trash2, Palette, HelpCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SavedPalette {
  id: string;
  name: string;
  colorPalettes: Array<{
    id: string;
    color: string;
    name: string;
  }>;
  createdAt: number;
}

interface SavedPalettesSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  savedPalettes: SavedPalette[];
  onLoadPalette: (palette: SavedPalette) => void;
  onDeletePalette: (id: string) => void;
  onSavePalette: (name: string) => void;
  currentPalettes: Array<{
    id: string;
    color: string;
    name: string;
  }>;
}

export function SavedPalettesSidebar({
  isOpen,
  onClose,
  savedPalettes,
  onLoadPalette,
  onDeletePalette,
  onSavePalette,
  currentPalettes,
}: SavedPalettesSidebarProps) {
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [paletteName, setPaletteName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSaveClick = () => {
    setPaletteName("");
    setSaveDialogOpen(true);
  };

  const handleSaveConfirm = () => {
    if (paletteName.trim()) {
      onSavePalette(paletteName.trim());
      setSaveDialogOpen(false);
      setPaletteName("");
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-10"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-full sm:w-[196px] bg-white dark:bg-grayDark-1 border-r border-black/[0.05] dark:border-white/[0.05] z-20 flex flex-col shadow-lg animate-in slide-in-from-left duration-300">
        <div className="flex flex-col justify-between px-3 py-4 h-full">
          {/* Leading Section */}
          <div className="flex flex-col gap-4">
            {/* Topbar */}
            <div className="flex gap-2 items-center">
              <div className="flex-1 flex flex-col gap-1">
                <div className="bg-white dark:bg-grayDark-1 flex items-center px-3 py-1 rounded-xl shrink-0 w-full">
                  <p className="flex-1 text-sm font-medium leading-5 text-gray-11 dark:text-grayDark-11 truncate">
                    Durable color generator
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex items-center justify-center w-7 h-7 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <X className="w-4 h-4 text-gray-11 dark:text-grayDark-11" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-9 dark:text-grayDark-9" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search palette"
                className="w-full pl-9 pr-3 py-1.5 h-8 text-sm rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-grayDark-1 text-gray-11 dark:text-grayDark-11 placeholder:text-gray-9 dark:placeholder:text-grayDark-9"
              />
            </div>

            {/* Saved color palettes section */}
            <div className="flex flex-col gap-2">
              <div className="px-2">
                <p className="text-xs font-medium leading-4 text-gray-11 dark:text-grayDark-11">
                  Saved color palettes
                </p>
              </div>

              {/* Palettes List */}
              <div className="flex flex-col gap-3">
                {(() => {
                  const filteredPalettes = savedPalettes.filter((palette) =>
                    palette.name.toLowerCase().includes(searchQuery.toLowerCase())
                  );
                  
                  if (filteredPalettes.length === 0) {
                    return (
                      <div className="text-center py-8">
                        <p className="text-xs text-gray-11 dark:text-grayDark-11">
                          {searchQuery ? "No palettes found" : "No saved palettes yet"}
                        </p>
                      </div>
                    );
                  }
                  
                  return filteredPalettes.map((palette) => (
                    <div
                      key={palette.id}
                      className="bg-white dark:bg-grayDark-1 flex flex-col gap-1 h-[72px] overflow-hidden pb-1.5 pt-1 px-1 rounded-2xl shadow-[0px_0px_0px_1px_rgba(0,0,0,0.1)] dark:shadow-[0px_0px_0px_1px_rgba(255,255,255,0.1)] cursor-pointer hover:opacity-90 transition-opacity group"
                      onClick={() => onLoadPalette(palette)}
                    >
                      {/* Color Thumbnail */}
                      <div className="bg-gray-100 dark:bg-grayDark-2 flex grow items-center overflow-hidden rounded-xl w-full min-h-0">
                        {palette.colorPalettes.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex-1 h-full min-w-0"
                            style={{ backgroundColor: item.color }}
                            title={item.color}
                          />
                        ))}
                      </div>
                      {/* Palette Name */}
                      <div className="flex flex-col gap-1 items-center justify-center px-2 py-0 shrink-0 w-full">
                        <p className="font-semibold leading-4 text-xs text-gray-11 dark:text-grayDark-11 truncate w-full text-center">
                          {palette.name}
                        </p>
                      </div>
                    </div>
                  ));
                })()}

                {/* New Palette Button */}
                <button
                  onClick={handleSaveClick}
                  className="bg-black/[0.05] dark:bg-white/[0.05] flex items-center justify-center px-2 py-1 rounded-xl w-full hover:bg-black/[0.08] dark:hover:bg-white/[0.08] transition-colors"
                >
                  <Palette className="w-3.5 h-3.5 text-gray-11 dark:text-grayDark-11" />
                  <p className="text-sm font-medium leading-5 text-gray-11 dark:text-grayDark-11 ml-2">
                    New palette
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Trailing Section - Help & Support */}
          <div className="flex flex-col gap-1">
            <div className="flex gap-1 items-center">
              <button className="flex items-center justify-center px-2 py-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                <HelpCircle className="w-5 h-5 text-gray-11 dark:text-grayDark-11" />
                <p className="text-sm font-medium leading-5 text-gray-11 dark:text-grayDark-11 ml-1 tracking-[0.28px]">
                  Help & Support
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Save Dialog */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Color Palette</DialogTitle>
            <DialogDescription>
              Enter a name for this color palette combination.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={paletteName}
              onChange={(e) => setPaletteName(e.target.value)}
              placeholder="e.g., Brand Colors, Dark Theme"
              className="w-full"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSaveConfirm();
                }
              }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setSaveDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveConfirm}
              disabled={!paletteName.trim()}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

