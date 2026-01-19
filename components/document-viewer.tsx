"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  FileText,
  Building2,
  Calendar,
  User,
  ExternalLink,
} from "lucide-react"
import { useState } from "react"
import { type UploadedDocument, type DocumentRequirement, formatFileSize, formatDateTime, getStatusColor, getStatusLabel, downloadDocument } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

interface DocumentViewerProps {
  document: UploadedDocument & { requirement?: DocumentRequirement; customerName?: string } | null
  isOpen: boolean
  onClose: () => void
}

export function DocumentViewer({ document, isOpen, onClose }: DocumentViewerProps) {
  const [zoom, setZoom] = useState(100)
  const [isFullscreen, setIsFullscreen] = useState(false)

  if (!document) return null

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200))
  }

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50))
  }

  const handleResetZoom = () => {
    setZoom(100)
  }

  const previewUrl = document.previewUrl || null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn(
        "p-0 gap-0 overflow-hidden",
        isFullscreen ? "max-w-[95vw] w-[95vw] h-[95vh] max-h-[95vh]" : "max-w-5xl w-full h-[85vh] max-h-[85vh]"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-card">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <h3 className="font-medium text-foreground truncate">
                {document.requirement?.name || document.fileName}
              </h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="truncate">{document.fileName}</span>
                <span className="shrink-0">•</span>
                <span className="shrink-0">{formatFileSize(document.fileSize)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge className={cn("shrink-0", getStatusColor(document.status))}>
              {getStatusLabel(document.status)}
            </Badge>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/30">
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={handleZoomOut}
              disabled={zoom <= 50}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground min-w-[60px] text-center">
              {zoom}%
            </span>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={handleZoomIn}
              disabled={zoom >= 200}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={handleResetZoom}
            >
              <RotateCw className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
            >
              <Maximize2 className="h-4 w-4 mr-2" />
              {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            </Button>
            {previewUrl && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.open(previewUrl, '_blank')}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open in New Tab
              </Button>
            )}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                if (document.previewUrl) {
                  downloadDocument(document.previewUrl, document.fileName)
                }
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Document Preview */}
          <div className="flex-1 overflow-auto bg-muted/20 p-4">
            {previewUrl ? (
              <div 
                className="w-full h-full flex items-start justify-center"
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
              >
                <iframe
                  src={previewUrl}
                  className="w-full bg-white rounded-lg shadow-lg border"
                  style={{ 
                    minHeight: '800px',
                    maxWidth: '800px'
                  }}
                  title={document.fileName}
                />
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
                <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-4">
                  <FileText className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">Preview Not Available</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  This document type cannot be previewed in the browser. 
                  Please download the file to view its contents.
                </p>
                <Button 
                  variant="outline" 
                  className="mt-4 bg-transparent"
                  onClick={() => {
                    if (document.previewUrl) {
                      downloadDocument(document.previewUrl, document.fileName)
                    }
                  }}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Document
                </Button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="w-72 border-l bg-card overflow-auto">
            <div className="p-4 space-y-4">
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Document Details</h4>
                <div className="space-y-3">
                  {document.customerName && (
                    <div className="flex items-start gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">Customer</p>
                        <p className="text-sm font-medium text-foreground">{document.customerName}</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Uploaded By</p>
                      <p className="text-sm font-medium text-foreground">{document.uploadedBy}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Upload Date</p>
                      <p className="text-sm font-medium text-foreground">{formatDateTime(document.uploadedAt)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Version</p>
                      <p className="text-sm font-medium text-foreground">v{document.version}</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">File Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">File Name</span>
                    <span className="font-medium text-foreground truncate ml-2 max-w-[140px]" title={document.fileName}>
                      {document.fileName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">File Size</span>
                    <span className="font-medium text-foreground">{formatFileSize(document.fileSize)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">File Type</span>
                    <span className="font-medium text-foreground">
                      {document.fileType.split('/').pop()?.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {document.requirement && (
                <>
                  <Separator />
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-3">Requirement</h4>
                    <div className="space-y-2">
                      <p className="text-sm text-foreground font-medium">{document.requirement.name}</p>
                      <p className="text-xs text-muted-foreground">{document.requirement.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {document.requirement.category}
                        </Badge>
                        {document.requirement.required && (
                          <Badge variant="secondary" className="text-xs">
                            Required
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {document.metadata && (
                <>
                  <Separator />
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-3">Metadata</h4>
                    <div className="space-y-2 text-sm">
                      {document.metadata.documentType && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Type</span>
                          <span className="font-medium text-foreground">{document.metadata.documentType}</span>
                        </div>
                      )}
                      {document.metadata.businessAccessLayer && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Business Layer</span>
                          <span className="font-medium text-foreground">{document.metadata.businessAccessLayer}</span>
                        </div>
                      )}
                      {document.metadata.geographicAccessLayer && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Geographic</span>
                          <span className="font-medium text-foreground">{document.metadata.geographicAccessLayer}</span>
                        </div>
                      )}
                      {document.metadata.expiryDate && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Expiry Date</span>
                          <span className="font-medium text-foreground">{document.metadata.expiryDate}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
