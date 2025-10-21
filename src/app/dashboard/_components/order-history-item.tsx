'use client';
import React, { useState, useMemo } from 'react';
import type { Order } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CopyPlus, FileDown, Loader2, Share2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface OrderHistoryItemProps {
  order: Order;
  supplierName: string;
  onReplicate: (order: Order) => void;
}

export function OrderHistoryItem({ order, supplierName, onReplicate }: OrderHistoryItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isShareApiAvailable, setIsShareApiAvailable] = useState(false);

  React.useEffect(() => {
    // The Web Share API is only available in secure contexts (HTTPS)
    // and requires a check for both navigator.share and navigator.canShare.
    if (typeof window !== 'undefined' && navigator.share && navigator.canShare) {
      setIsShareApiAvailable(true);
    }
  }, []);


  const totalItems = useMemo(() => {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }, [order.items]);

  const generatePdfBlob = async (): Promise<Blob> => {
    const reportElement = document.createElement('div');
    reportElement.style.position = 'absolute';
    reportElement.style.left = '-9999px';
    reportElement.style.width = '780px';
    reportElement.style.fontFamily = `'Inter', sans-serif`;
    reportElement.style.padding = '20px';
    reportElement.style.color = '#333';
    reportElement.style.background = 'white';


    let itemsHtml = '';
    order.items.forEach(item => {
      const highlightStyle = item.quantity > 0 ? 'background-color: #f0f8ff;' : '';
      itemsHtml += `
        <tr style="${highlightStyle}">
            <td style="border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 14px;">${item.product}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right; font-size: 14px;">${item.quantity}</td>
        </tr>
      `;
    });

    reportElement.innerHTML = `
      <div style="margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #3b82f6;">
          <h1 style="font-size: 24px; font-weight: bold; margin-bottom: 5px; color: #3b82f6;">Reporte de Pedido - ${supplierName}</h1>
          <div style="font-size: 14px;">
              <p style="margin: 2px 0;"><strong>ID del Pedido:</strong> ${order.id}</p>
              <p style="margin: 2px 0;"><strong>Fecha:</strong> ${order.date}</p>
          </div>
      </div>
      <h2 style="font-size: 18px; font-weight: 600; margin-top: 15px; margin-bottom: 10px; border-bottom: 1px solid #ccc; padding-bottom: 5px;">Detalle de Artículos</h2>
      <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <thead>
            <tr>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 14px; background-color: #f3f4f6; font-weight: 600;">Artículo</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: right; font-size: 14px; background-color: #f3f4f6; font-weight: 600;">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
      </table>
      <p style="text-align: right; font-size: 16px; font-weight: bold; margin-top: 15px; padding-top: 10px; border-top: 2px solid #333;">Cantidad Total de Artículos: ${totalItems}</p>
    `;

    document.body.appendChild(reportElement);

    const canvas = await html2canvas(reportElement, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: 'a4'
    });
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const ratio = canvas.width / canvas.height;
    const height = pdfWidth / ratio;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, height < pdfHeight ? height : pdfHeight);
    
    document.body.removeChild(reportElement);

    return pdf.output('blob');
  };

  const handleExportOrderPdf = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExporting(true);
    try {
      const pdfBlob = await generatePdfBlob();
      const pdfUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = `Pedido-${supplierName}-${order.date}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(pdfUrl);
    } catch (err) {
      console.error("Error generating PDF:", err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareOrderPdf = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isShareApiAvailable) return;

    setIsSharing(true);
    try {
        const pdfBlob = await generatePdfBlob();
        const fileName = `Pedido-${supplierName}-${order.date}.pdf`;
        const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

        if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
            await navigator.share({
                files: [pdfFile],
                title: `Pedido para ${supplierName}`,
                text: `Adjunto el pedido del ${order.date}.`,
            });
        } else {
            console.warn("No se pueden compartir archivos en este navegador.");
            // Fallback to download if sharing files is not supported
            handleExportOrderPdf(e);
        }
    } catch (err) {
        // Silently catch AbortError if the user cancels the share dialog
        if ((err as DOMException).name !== 'AbortError') {
          console.error("Error al compartir el PDF:", err);
        }
    } finally {
        setIsSharing(false);
    }
  };
  
  const handleReplicateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onReplicate(order);
  }

  return (
    <Accordion type="single" collapsible className="w-full" value={isExpanded ? 'item-1' : ''} onValueChange={(value) => setIsExpanded(value === 'item-1')}>
      <AccordionItem value="item-1" className="border rounded-lg bg-card transition-shadow hover:shadow-md">
        <div className="flex items-center justify-between w-full gap-2 p-4">
            <AccordionTrigger className="p-0 text-left hover:no-underline flex-grow [&>svg]:ml-2">
                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 flex-grow">
                  <div className='flex-grow'>
                    <span className="font-semibold text-foreground">Fecha: {order.date}</span>
                    <p className="text-sm text-muted-foreground block sm:hidden">ID: {order.id}</p>
                  </div>
                  <Badge variant="secondary" className="whitespace-nowrap mt-1 sm:mt-0 w-fit">{totalItems} artículos</Badge>
                </div>
            </AccordionTrigger>
            <div className="flex items-center gap-1 sm:gap-2">
                <Button size="icon" variant="ghost" onClick={handleReplicateClick} title="Reutilizar este pedido">
                    <CopyPlus className="h-5 w-5 text-primary" />
                </Button>
                {isShareApiAvailable && (
                  <Button size="icon" variant="ghost" onClick={handleShareOrderPdf} title="Compartir PDF" disabled={isSharing}>
                      {isSharing ? <Loader2 className="h-5 w-5 animate-spin"/> : <Share2 className="h-5 w-5 text-blue-500" />}
                  </Button>
                )}
                <Button size="icon" variant="ghost" onClick={handleExportOrderPdf} title="Exportar a PDF" disabled={isExporting}>
                    {isExporting ? <Loader2 className="h-5 w-5 animate-spin"/> : <FileDown className="h-5 w-5 text-destructive" />}
                </Button>
            </div>
          </div>
        <AccordionContent>
          <div className="p-4 pt-0">
             <div className="text-sm text-muted-foreground mb-2 hidden sm:block">ID: {order.id}</div>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Artículo</TableHead>
                        <TableHead className="text-right">Cant.</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {order.items.map((item, index) => (
                        <TableRow key={item.id || index}>
                            <TableCell className="font-medium pr-1 whitespace-normal break-words">{item.product}</TableCell>
                            <TableCell className="text-right px-2">{item.quantity}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                        <TableCell className="text-right font-bold text-lg">TOTAL</TableCell>
                        <TableCell className="text-right font-extrabold text-lg text-primary-foreground/90">
                           {totalItems}
                        </TableCell>
                    </TableRow>
                </TableFooter>
             </Table>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
