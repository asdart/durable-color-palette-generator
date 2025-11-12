"use client";

import { useEffect, useState } from "react";
import { X, Save, Trash2 } from "lucide-react";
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
      <div className="fixed left-0 top-0 h-full w-full sm:w-80 bg-white dark:bg-grayDark-1 border-r border-black/10 dark:border-white/10 z-20 flex flex-col shadow-lg animate-in slide-in-from-left duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-black/10 dark:border-white/10">
          <h2 className="text-lg font-medium text-gray-12 dark:text-grayDark-12">
            Saved Palettes
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5 text-gray-11 dark:text-grayDark-11" />
          </button>
        </div>

        {/* Save Button */}
        <div className="p-4 border-b border-black/10 dark:border-white/10">
          <Button
            onClick={handleSaveClick}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gray-12 dark:bg-grayDark-12 text-white hover:opacity-90"
          >
            <Save className="w-4 h-4" />
            <span className="text-sm font-medium">Save Current Palette</span>
          </Button>
        </div>

        {/* Saved Palettes List */}
        <div className="flex-1 overflow-y-auto p-4">
          {savedPalettes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-gray-11 dark:text-grayDark-11">
                No saved palettes yet
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {savedPalettes.map((palette) => (
                <div
                  key={palette.id}
                  className="p-3 rounded-xl bg-black/3 dark:bg-white/3 border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer group"
                  onClick={() => onLoadPalette(palette)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-12 dark:text-grayDark-12 truncate">
                        {palette.name}
                      </h3>
                      <div className="flex gap-1 mt-2">
                        {palette.colorPalettes.slice(0, 5).map((item, idx) => (
                          <div
                            key={idx}
                            className="w-6 h-6 rounded-lg border border-black/10 dark:border-white/10 flex-shrink-0"
                            style={{ backgroundColor: item.color }}
                            title={item.color}
                          />
                        ))}
                        {palette.colorPalettes.length > 5 && (
                          <div className="w-6 h-6 rounded-lg border border-black/10 dark:border-white/10 flex items-center justify-center bg-black/5 dark:bg-white/5">
                            <span className="text-xs text-gray-11 dark:text-grayDark-11">
                              +{palette.colorPalettes.length - 5}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeletePalette(palette.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/20 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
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

