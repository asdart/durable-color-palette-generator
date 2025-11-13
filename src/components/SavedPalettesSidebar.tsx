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

  return (
    <>
      <div className="fixed left-0 top-0 h-full w-[224px] bg-white dark:bg-grayDark-1 border-r border-black/[0.05] dark:border-white/[0.05] flex flex-col z-10">
        <div className="flex flex-col justify-between px-3 py-4 h-full">
          {/* Leading Section */}
          <div className="flex flex-col gap-4">
            {/* Logo */}
            <div className="flex items-center px-2 py-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="85"
                height="16"
                viewBox="0 0 85 16"
                fill="none"
                className="flex-shrink-0"
              >
                <path
                  d="M10.3203 11.8856C10.3203 11.8856 10.454 11.7568 10.6141 11.5964L16.4518 5.74635C16.6119 5.58595 16.6119 5.32379 16.4518 5.1634L14.4714 3.17882C14.3114 3.01843 13.9951 2.88702 13.7689 2.88767L6.87374 2.89089C6.64748 2.89089 6.33123 3.02229 6.17118 3.18268L4.19399 5.1634C4.03393 5.32379 4.03393 5.58595 4.19399 5.74635L7.98961 9.54997C8.14966 9.71036 8.14966 9.97253 7.98961 10.1329L6.53435 11.5912C6.3743 11.7516 6.11269 11.7516 5.95264 11.5912L0.120039 5.74635C-0.0400131 5.58595 -0.0400131 5.32379 0.120039 5.1634L4.97689 0.295659C5.13695 0.135269 5.45319 0.00386482 5.67945 0.00386482L14.9612 0C15.1875 0 15.5037 0.13076 15.6638 0.29115L20.5251 5.16276C20.6852 5.32315 20.6852 5.58531 20.5251 5.7457L10.6141 15.6796C10.454 15.84 10.1924 15.84 10.0324 15.6796L8.57261 14.2167C8.41256 14.0564 8.41256 13.7942 8.57261 13.6338L10.0279 12.1755C10.1879 12.0151 10.3197 11.885 10.3216 11.8863L10.3203 11.8856Z"
                  fill="#202020"
                  className="dark:fill-grayDark-12"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M57.5103 4.88929C59.1214 4.88929 60.9415 5.56011 60.9415 7.79251V12.8402C60.9415 13.2306 60.727 13.445 60.3367 13.445H59.6329C59.2425 13.445 59.0281 13.2361 59.0281 12.8622V12.2849H58.9619C58.599 12.9942 57.8072 13.6156 56.4821 13.6156C54.8711 13.6155 53.656 12.7357 53.6559 11.0752C53.6559 9.17275 55.223 8.68335 56.8616 8.5074C58.3516 8.34795 58.9509 8.32038 58.951 7.74862V7.71544C58.951 6.88523 58.4451 6.41232 57.5214 6.41231C56.8122 6.41231 56.3228 6.67632 56.0314 7.0392C55.817 7.3196 55.6244 7.46248 55.2781 7.41302L54.6127 7.31956C54.1894 7.25908 53.9859 6.96773 54.1894 6.58284C54.7887 5.46118 55.9983 4.88931 57.5103 4.88929ZM58.9565 9.42012C58.6979 9.62903 57.6534 9.7609 57.131 9.83238C56.2403 9.95884 55.5749 10.2778 55.5748 11.0421C55.5748 11.7734 56.1689 12.1528 56.9991 12.1528C58.1977 12.1528 58.9564 11.3556 58.9565 10.4154V9.42012Z"
                  fill="#202020"
                  className="dark:fill-grayDark-12"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M80.3684 4.88929C82.4468 4.88929 84.2284 6.19243 84.2284 9.15613V9.16159C84.2284 9.55198 84.014 9.76642 83.6236 9.76643H78.3449C78.3614 11.2125 79.2138 12.0594 80.5005 12.0594C81.1602 12.0593 81.7045 11.8394 82.0399 11.4106C82.2543 11.1302 82.4523 10.9872 82.7932 11.0257L83.4642 11.1025C83.8875 11.152 84.1074 11.3831 83.9699 11.6965C83.453 12.8676 82.1995 13.6099 80.473 13.6099C77.9272 13.6099 76.371 11.9219 76.371 9.27164C76.371 6.66535 77.949 4.88931 80.3684 4.88929ZM80.3959 6.43982C79.2082 6.43983 78.4108 7.34716 78.3504 8.42486H82.3205C82.3095 7.27567 81.5396 6.43982 80.3959 6.43982Z"
                  fill="#202020"
                  className="dark:fill-grayDark-12"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M64.4166 2.18431C64.807 2.18433 65.0214 2.39877 65.0214 2.78915V6.39613H65.104C65.4064 5.78581 66.0277 4.88953 67.5177 4.8895C69.4696 4.8895 71.0039 6.41818 71.0039 9.23342C71.0039 12.0156 69.5137 13.5937 67.5233 13.5937C66.0717 13.5937 65.4174 12.7304 65.104 12.1146H64.9885V12.8404C64.9885 13.2308 64.774 13.4452 64.3836 13.4452H63.6358C63.2454 13.4452 63.0309 13.2308 63.0309 12.8404V2.78915C63.0309 2.39876 63.2454 2.18431 63.6358 2.18431H64.4166ZM66.9678 6.52256C65.6867 6.52258 64.983 7.58395 64.983 9.2225C64.983 10.861 65.6977 11.9606 66.9678 11.9607C68.282 11.9607 68.9749 10.806 68.9749 9.2225C68.9749 7.64991 68.293 6.52256 66.9678 6.52256Z"
                  fill="#202020"
                  className="dark:fill-grayDark-12"
                />
                <path
                  d="M40.045 5.00017C40.4353 5.00019 40.6498 5.21463 40.6498 5.60501V10.0699C40.6498 11.1421 41.2877 11.8183 42.2444 11.8183C43.1242 11.8182 44.0423 11.1805 44.0423 9.89391V5.60501C44.0423 5.21462 44.2568 5.00017 44.6472 5.00017H45.428C45.8184 5.00019 46.0329 5.21463 46.0329 5.60501V12.841C46.0329 13.2314 45.8184 13.4459 45.428 13.4459H44.7077C44.3173 13.4459 44.1028 13.2314 44.1028 12.841V11.9449H44.0148C43.6299 12.8906 42.7391 13.5559 41.4745 13.5559C39.814 13.5559 38.6593 12.4067 38.6593 10.3778V5.60501C38.6593 5.21462 38.8737 5.00017 39.2641 5.00017H40.045Z"
                  fill="#202020"
                  className="dark:fill-grayDark-12"
                />
                <path
                  d="M52.3244 4.87921C52.7038 4.8957 52.8963 5.13216 52.8963 5.51156V6.1164C52.8963 6.52877 52.7314 6.71562 52.4399 6.67713C52.286 6.66064 52.1211 6.64983 51.9727 6.64983C50.8785 6.64983 50.0702 7.40852 50.0702 8.48073V12.841C50.0702 13.2314 49.8557 13.4459 49.4653 13.4459H48.6845C48.2941 13.4459 48.0796 13.2314 48.0796 12.841V5.60501C48.0796 5.21462 48.2941 5.00017 48.6845 5.00017H49.4048C49.7952 5.00019 50.0097 5.21463 50.0097 5.60501V6.4079H50.0977C50.4056 5.42916 51.2139 4.87921 52.1816 4.87921H52.3244Z"
                  fill="#202020"
                  className="dark:fill-grayDark-12"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M31.4199 2.18431C34.774 2.18434 36.8084 4.29581 36.8084 7.80385C36.8084 11.3229 34.7739 13.4452 31.3428 13.4452H28.1317C27.7413 13.4452 27.5269 13.2308 27.5269 12.8404V2.78915C27.5269 2.39876 27.7413 2.18431 28.1317 2.18431H31.4199ZM29.5667 11.6803H31.2439C33.5918 11.6803 34.7849 10.3936 34.785 7.80385C34.785 5.22505 33.5918 3.94927 31.3044 3.94927H29.5667V11.6803Z"
                  fill="#202020"
                  className="dark:fill-grayDark-12"
                />
                <path
                  d="M74.0823 2.18431C74.4726 2.18433 74.6871 2.39877 74.6871 2.78915V12.8404C74.6871 13.2308 74.4726 13.4452 74.0823 13.4452H73.3014C72.911 13.4452 72.6966 13.2308 72.6966 12.8404V2.78915C72.6966 2.39876 72.911 2.18431 73.3014 2.18431H74.0823Z"
                  fill="#202020"
                  className="dark:fill-grayDark-12"
                />
              </svg>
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
                      <div className="text-center py-8 animate-in fade-in duration-300">
                        <p className="text-xs text-gray-11 dark:text-grayDark-11">
                          {searchQuery ? "No palettes found" : "No saved palettes yet"}
                        </p>
                      </div>
                    );
                  }
                  
                  return filteredPalettes.map((palette, index) => (
                    <div
                      key={palette.id}
                      className="bg-white dark:bg-grayDark-1 flex flex-col gap-1 h-[72px] overflow-hidden pb-1.5 pt-1 px-1 rounded-2xl shadow-[0px_0px_0px_1px_rgba(0,0,0,0.1)] dark:shadow-[0px_0px_0px_1px_rgba(255,255,255,0.1)] cursor-pointer hover:bg-[#F5F5F5] dark:hover:bg-grayDark-2 hover:shadow-[0_0_0_1px_rgba(0,0,0,0.10)] transition-all duration-300 ease-out animate-in fade-in slide-in-from-top-2 group"
                      style={{
                        animationDelay: `${index * 30}ms`,
                        animationFillMode: "both",
                      }}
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

