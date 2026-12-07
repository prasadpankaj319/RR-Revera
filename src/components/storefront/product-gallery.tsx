"use client";

import * as React from "react";
import Image from "next/image";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types/database";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [zoomOpen, setZoomOpen] = React.useState(false);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setActiveIndex(Math.max(0, Math.min(idx, images.length - 1)));
  };

  const scrollToIndex = (index: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(index, images.length - 1));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
    setActiveIndex(clamped);
  };

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-none bg-cream text-muted md:rounded-3xl md:border md:border-border-soft">
        <Sparkles className="h-8 w-8 text-orchid/60" />
        <p className="text-sm font-medium">Product photography coming soon</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden bg-cream md:rounded-3xl md:border md:border-border-soft">
        {/* Swipeable horizontal snap carousel */}
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory overflow-x-auto no-scrollbar"
          aria-label={`${productName} photo gallery`}
        >
          {images.map((img, index) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                setActiveIndex(index);
                setZoomOpen(true);
              }}
              aria-label={`Zoom image ${index + 1} of ${images.length}`}
              className="relative aspect-[4/5] w-full shrink-0 snap-center cursor-zoom-in focus:outline-none"
            >
              <Image
                src={img.url}
                alt={`${productName} — view ${index + 1}`}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>

        {/* Zoom hint pill */}
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Open pinch-to-zoom image viewer"
          className="absolute bottom-3 right-3 inline-flex h-11 items-center gap-1.5 rounded-full bg-white/90 px-3.5 text-xs font-semibold text-plum shadow-sm backdrop-blur-xs hover:bg-white"
        >
          <ZoomIn className="h-4 w-4" />
          Zoom
        </button>

        {/* Image counter badge when multiple */}
        {images.length > 1 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            {activeIndex + 1} / {images.length}
          </span>
        )}

        {/* Desktop prev/next arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous photo"
              className="hidden md:inline-flex absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white/90 text-plum shadow-sm disabled:opacity-40 hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === images.length - 1}
              aria-label="Next photo"
              className="hidden md:inline-flex absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white/90 text-plum shadow-sm disabled:opacity-40 hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Dot indicators (mobile) & thumbnails (tablet/desktop) */}
      {images.length > 1 && (
        <>
          <div className="flex justify-center gap-1.5 md:hidden">
            {images.map((img, index) => (
              <button
                key={img.id}
                type="button"
                aria-label={`View photo ${index + 1}`}
                onClick={() => scrollToIndex(index)}
                className="flex h-11 w-11 items-center justify-center"
              >
                <span
                  className={cn(
                    "block h-2 rounded-full transition-all",
                    index === activeIndex
                      ? "w-5 bg-plum"
                      : "w-2 bg-border-soft"
                  )}
                />
              </button>
            ))}
          </div>

          <div className="hidden gap-2.5 md:flex">
            {images.map((img, index) => (
              <button
                key={img.id}
                type="button"
                onClick={() => scrollToIndex(index)}
                className={cn(
                  "relative h-20 w-16 overflow-hidden rounded-xl border-2 bg-cream transition-all",
                  index === activeIndex
                    ? "border-plum shadow-xs"
                    : "border-transparent opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={img.url}
                  alt={`${productName} thumbnail ${index + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </>
      )}

      <PinchZoomModal
        key={`${activeIndex}-${zoomOpen}`}
        open={zoomOpen}
        onOpenChange={setZoomOpen}
        images={images}
        activeIndex={activeIndex}
        onSelectIndex={scrollToIndex}
        productName={productName}
      />
    </div>
  );
}

interface PinchZoomModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: ProductImage[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  productName: string;
}

function PinchZoomModal({
  open,
  onOpenChange,
  images,
  activeIndex,
  onSelectIndex,
  productName,
}: PinchZoomModalProps) {
  const [scale, setScale] = React.useState(1);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const pinchStartDistance = React.useRef<number | null>(null);
  const pinchStartScale = React.useRef(1);
  const dragStart = React.useRef<{ x: number; y: number } | null>(null);
  const offsetRef = React.useRef({ x: 0, y: 0 });

  const clampScale = (value: number) => Math.max(1, Math.min(3.5, value));

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistance.current = Math.hypot(dx, dy);
      pinchStartScale.current = scale;
      dragStart.current = null;
    } else if (e.touches.length === 1 && scale > 1) {
      dragStart.current = {
        x: e.touches[0].clientX - offsetRef.current.x,
        y: e.touches[0].clientY - offsetRef.current.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistance.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextScale = clampScale(
        pinchStartScale.current * (dist / pinchStartDistance.current)
      );
      setScale(nextScale);
      if (nextScale === 1) {
        setOffset({ x: 0, y: 0 });
        offsetRef.current = { x: 0, y: 0 };
      }
    } else if (e.touches.length === 1 && dragStart.current && scale > 1) {
      const next = {
        x: e.touches[0].clientX - dragStart.current.x,
        y: e.touches[0].clientY - dragStart.current.y,
      };
      setOffset(next);
      offsetRef.current = next;
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistance.current = null;
    dragStart.current = null;
  };

  const current = images[activeIndex] ?? images[0];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/90 backdrop-blur-xs" />
        <DialogPrimitive.Content className="fixed inset-0 z-50 flex flex-col justify-between p-4 focus:outline-none">
          <DialogPrimitive.Title className="sr-only">
            {productName} zoom view
          </DialogPrimitive.Title>

          {/* Top controls */}
          <div className="flex items-center justify-between text-white">
            <span className="text-xs font-medium text-white/80">
              Pinch or use + / - to zoom ({Math.round(scale * 100)}%)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = clampScale(scale - 0.5);
                  setScale(next);
                  if (next === 1) {
                    setOffset({ x: 0, y: 0 });
                    offsetRef.current = { x: 0, y: 0 };
                  }
                }}
                aria-label="Zoom out"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <ZoomOut className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setScale((s) => clampScale(s + 0.5))}
                aria-label="Zoom in"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <ZoomIn className="h-5 w-5" />
              </button>
              <DialogPrimitive.Close
                aria-label="Close zoom viewer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </DialogPrimitive.Close>
            </div>
          </div>

          {/* Pinch-zoomable canvas */}
          <div
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onDoubleClick={() => {
              if (scale > 1) {
                setScale(1);
                setOffset({ x: 0, y: 0 });
                offsetRef.current = { x: 0, y: 0 };
              } else {
                setScale(2);
              }
            }}
            className="relative my-3 flex-1 overflow-hidden touch-none select-none"
          >
            {current && (
              <div
                style={{
                  transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
                }}
                className="relative h-full w-full transition-transform duration-75"
              >
                <Image
                  src={current.url}
                  alt={`${productName} zoomed`}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              </div>
            )}
          </div>

          {/* Bottom image switchers if multiple */}
          {images.length > 1 && (
            <div className="flex items-center justify-center gap-3 pb-safe">
              <button
                type="button"
                onClick={() => onSelectIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous image"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white disabled:opacity-35"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="text-sm font-semibold text-white">
                {activeIndex + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={() => onSelectIndex(activeIndex + 1)}
                disabled={activeIndex === images.length - 1}
                aria-label="Next image"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white disabled:opacity-35"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
