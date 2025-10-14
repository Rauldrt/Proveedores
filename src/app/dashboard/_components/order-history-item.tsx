'use client';
import { useState, useMemo } from 'react';
import type { Order } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CopyPlus, FileDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface OrderHistoryItemProps {
  order: Order;
  supplierName: string;
  onReplicate: (order: Order) => void;
}

export function OrderHistoryItem({ order, supplierName, onReplicate }: OrderHistoryItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const totalAmount = useMemo(() => {
    return order.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  }, [order.items]);

  const handleExportOrderPdf = (e: React.MouseEvent) => {
    e.stopPropagation();

    const printWindow = window.open('', '', 'height=600,width=800');
    if (!printWindow) {
      alert('Por favor, permita las ventanas emergentes para exportar a PDF.');
      return;
    }

    printWindow.document.write('<html><head><title>Detalle del Pedido</title>');
    printWindow.document.write(`
        <style>
            body { font-family: 'Inter', sans-serif; padding: 20px; color: #333; }
            h1 { font-size: 24px; font-weight: bold; margin-bottom: 5px; color: #3b82f6; }
            h2 { font-size: 18px; font-weight: 600; margin-top: 15px; margin-bottom: 10px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
            .header { margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #3b82f6; }
            .info p { margin: 2px 0; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 14px; }
            th { background-color: #f3f4f6; font-weight: 600; }
            .total { text-align: right; font-size: 16px; font-weight: bold; margin-top: 15px; padding-top: 10px; border-top: 2px solid #333; }
        </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write(`
        <div class="header">
            <h1>Reporte de Pedido - ${supplierName}</h1>
            <div class="info">
                <p><strong>ID del Pedido:</strong> ${order.id}</p>
                <p><strong>Fecha:</strong> ${order.date}</p>
            </div>
        </div>
    `);
    printWindow.document.write('<h2>Detalle de Artículos</h2>');
    printWindow.document.write('<table>');
    printWindow.document.write('<thead><tr><th>Artículo</th><th>Cantidad</th><th>Precio Unitario</th><th>Subtotal</th></tr></thead>');
    printWindow.document.write('<tbody>');

    order.items.forEach(item => {
      const subtotal = (item.quantity * item.price).toFixed(2);
      printWindow.document.write(`
            <tr>
                <td>${item.product}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${subtotal}</td>
            </tr>
        `);
    });

    printWindow.document.write('</tbody></table>');
    printWindow.document.write(`<p class="total">Monto Total del Pedido: $${totalAmount.toFixed(2)}</p>`);
    printWindow.document.write('</body></html>');
    printWindow.document.close();

    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }, 250);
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
                  <Badge variant="secondary" className="whitespace-nowrap mt-1 sm:mt-0 w-fit">Total: ${totalAmount.toFixed(2)}</Badge>
                </div>
            </AccordionTrigger>
            <div className="flex items-center gap-1 sm:gap-2">
                <Button size="icon" variant="ghost" onClick={handleReplicateClick} title="Reutilizar este pedido">
                    <CopyPlus className="h-5 w-5 text-primary" />
                </Button>
                <Button size="icon" variant="ghost" onClick={handleExportOrderPdf} title="Exportar a PDF">
                    <FileDown className="h-5 w-5 text-destructive" />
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
                        <TableHead className="text-right">Precio</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {order.items.map(item => (
                        <TableRow key={item.id}>
                            <TableCell className="font-medium pr-1 whitespace-normal break-words">{item.product}</TableCell>
                            <TableCell className="text-right px-2">{item.quantity}</TableCell>
                            <TableCell className="text-right px-2">${item.price.toFixed(2)}</TableCell>
                            <TableCell className="text-right font-semibold pl-1">${(item.quantity * item.price).toFixed(2)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                        <TableCell colSpan={3} className="text-right font-bold text-lg">TOTAL</TableCell>
                        <TableCell className="text-right font-extrabold text-lg text-primary-foreground/90">
                           ${totalAmount.toFixed(2)}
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
