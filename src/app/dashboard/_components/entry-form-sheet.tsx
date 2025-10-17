'use client';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useEffect, useState, useTransition, useRef } from 'react';
import type { Supplier, Order } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { createOrder, createSupplier } from '@/lib/client-actions';
import { PlusCircle } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFirestore, useUser } from '@/firebase';

const itemSchema = z.object({
  id: z.string(),
  product: z.string().min(1, 'El nombre del producto es requerido.'),
  quantity: z.coerce.number().min(0, 'La cantidad debe ser al menos 0.'),
  lastQuantity: z.number().optional(),
});

const formSchema = z.object({
  name: z.string().optional(),
  contact: z.string().optional(),
  phone: z.string().optional(),
  items: z.array(itemSchema),
});

type EntryFormValues = z.infer<typeof formSchema>;

interface EntryFormSheetProps {
  isOpen: boolean;
  onClose: (newSupplierId?: string) => void;
  isNewSupplierMode: boolean;
  activeSupplier: Supplier | null | undefined;
  replicatedOrder: Order | null;
}

const generateId = (prefix = 'ID') => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

function TextareaAutosize({ field, ...props }: { field: any, [key: string]: any }) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [field.value]);

    return (
        <Textarea
            ref={textareaRef}
            rows={1}
            {...field}
            {...props}
            onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${target.scrollHeight}px`;
            }}
        />
    );
}

export function EntryFormSheet({
  isOpen,
  onClose,
  isNewSupplierMode,
  activeSupplier,
  replicatedOrder,
}: EntryFormSheetProps) {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isBulkImport, setIsBulkImport] = useState(false);
  const [bulkText, setBulkText] = useState('');
  
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  
  const isReplicationMode = !!replicatedOrder && !isNewSupplierMode;

  const form = useForm<EntryFormValues>({
    resolver: zodResolver(formSchema.refine(
        (data) => {
            if (isNewSupplierMode) {
                return data.name && data.name.length >= 2;
            }
            if (!isNewSupplierMode) {
                return data.items.length > 0;
            }
            return true;
        },
        {
          message: isNewSupplierMode 
            ? 'El nombre del proveedor es obligatorio y debe tener al menos 2 caracteres.'
            : 'Debe agregar al menos un artículo.',
          path: [isNewSupplierMode ? 'name' : 'items'],
        }
      )),
    defaultValues: {
      name: '',
      contact: '',
      phone: '',
      items: [],
    },
  });
  
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "items",
  });

  useEffect(() => {
    if (isOpen) {
      form.reset();
      setIsBulkImport(false);
      setBulkText('');
      
      let initialItems;

      if (isReplicationMode && replicatedOrder) {
        initialItems = replicatedOrder.items.map(item => ({
          ...item,
          id: generateId('IT'),
          lastQuantity: item.quantity,
          quantity: item.quantity, // Pre-fill new quantity with old one
        }));
        replace(initialItems);
      } else if (!isNewSupplierMode) {
        replace([{ id: generateId('IT'), product: '', quantity: 1, lastQuantity: 0 }]);
      } else {
        replace([]); // No items for new supplier mode
      }
    }
  }, [isOpen, isNewSupplierMode, replicatedOrder, form, isReplicationMode, replace]);


  const handleBulkImport = () => {
    if (!bulkText.trim()) return;
  
    const newItems = bulkText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line)
      .map((line) => {
        const parts = line.split(',').map((part) => part.trim());
        const quantityValue = parseInt(parts[1], 10);
  
        return {
          id: generateId('IT'),
          product: parts[0] || '',
          quantity: !isNaN(quantityValue) ? quantityValue : 1,
          lastQuantity: 0,
        };
      })
      .filter((item) => item.product);
  
    if (newItems.length > 0) {
      replace(newItems);
    }
    setIsBulkImport(false);
    setBulkText('');
  };

  const handleStartLongPress = (index: number) => {
    if (fields.length <= 1) return;
    longPressTimer.current = setTimeout(() => {
        setItemToDelete(index);
    }, 700); // 700ms for long press
  };

  const handleEndLongPress = () => {
    if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
    }
  };

  const confirmDeleteItem = () => {
    if (itemToDelete !== null) {
      remove(itemToDelete);
      setItemToDelete(null);
    }
  };

  const onSubmit = (values: EntryFormValues) => {
    if (!user) {
        toast({ title: 'Error', description: 'Debe iniciar sesión para realizar esta acción.', variant: 'destructive'});
        return;
    }

    startTransition(async () => {
      if (isNewSupplierMode) {
        const supplierData = {
            name: values.name!,
            contact: values.contact || '',
            phone: values.phone || '',
        };
        const result = await createSupplier(db, user.uid, supplierData);
        if (result.success) {
            toast({ title: 'Éxito', description: result.message });
            onClose(result.supplierId);
        } else {
            toast({ title: 'Error', description: result.message, variant: 'destructive'});
        }
      } else {
        if (!activeSupplier) return;
        const orderData = {
            date: new Date().toLocaleDateString('es-ES'),
            items: values.items.map(({id, lastQuantity, ...item}) => ({...item, id: id || `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`})),
        };
        const result = await createOrder(db, activeSupplier.id, orderData);
        if (result.success) {
            toast({ title: 'Éxito', description: result.message });
            onClose();
        } else {
            toast({ title: 'Error', description: result.message, variant: 'destructive'});
        }
      }
    });
  };

  const title = isNewSupplierMode 
        ? 'Registrar Nuevo Proveedor' 
        : isReplicationMode 
            ? `Reutilizando Pedido para ${activeSupplier?.name}`
            : 'Agregar Nuevo Pedido';

  return (
    <Sheet open={isOpen} onOpenChange={() => onClose()}>
      <SheetContent className="sm:max-w-xl w-full flex flex-col">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>
            {isNewSupplierMode ? "Complete los detalles del nuevo proveedor." : `Agregue un nuevo pedido para ${activeSupplier?.name}.`}
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 flex flex-col overflow-hidden">
             <ScrollArea className="flex-1 -mx-6 px-6">
                <div className="space-y-6 py-6">
                    {isNewSupplierMode ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem className="sm:col-span-2"><FormLabel>Nombre Proveedor*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="contact" render={({ field }) => (
                                <FormItem><FormLabel>Contacto</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                            )} />
                            <FormField control={form.control} name="phone" render={({ field }) => (
                                <FormItem><FormLabel>Teléfono</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                            )} />
                        </div>
                    ) : (
                        <>
                            {!isReplicationMode && (
                                <div className="flex items-center space-x-2 pt-4 border-t">
                                    <Switch id="bulk-import-switch" checked={isBulkImport} onCheckedChange={setIsBulkImport}/>
                                    <Label htmlFor="bulk-import-switch">Usar Carga Masiva</Label>
                                </div>
                            )}

                            {isBulkImport && !isReplicationMode ? (
                                <div className="space-y-2">
                                    <Textarea
                                        value={bulkText}
                                        onChange={(e) => setBulkText(e.target.value)}
                                        rows={6}
                                        placeholder='Pega el listado aquí. Formato: Nombre, Cantidad'
                                    />
                                    <FormDescription>
                                        Cada línea debe tener el formato: <code>Nombre Artículo, Cantidad</code>
                                    </FormDescription>
                                    <Button type="button" onClick={handleBulkImport}>Procesar Artículos</Button>
                                </div>
                            ) : (
                                <div className="w-full">
                                {isReplicationMode && (
                                    <p className="text-sm font-semibold text-primary-foreground/80 mb-3 p-2 bg-primary/10 rounded-md">
                                    Modifica la columna "Cant. Nueva" para ajustar el pedido.
                                    </p>
                                )}
                                <p className="text-xs text-muted-foreground mb-2">
                                    Mantén presionado sobre una fila para eliminar un artículo.
                                </p>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className={isReplicationMode ? "w-[70%]" : "w-[80%]"}>Artículo</TableHead>
                                            {isReplicationMode && <TableHead className="text-center w-[15%]">Cant. Hist. <br/> ({replicatedOrder?.date})</TableHead>}
                                            <TableHead className="w-[15%]">Cant. Nueva</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {fields.map((field, index) => {
                                            return (
                                                <TableRow 
                                                    key={field.id}
                                                    onMouseDown={() => handleStartLongPress(index)}
                                                    onMouseUp={handleEndLongPress}
                                                    onMouseLeave={handleEndLongPress}
                                                    onTouchStart={() => handleStartLongPress(index)}
                                                    onTouchEnd={handleEndLongPress}
                                                    className={fields.length > 1 ? 'cursor-pointer' : ''}
                                                >
                                                    <TableCell className="pr-1 align-top whitespace-normal break-words">
                                                        <FormField
                                                        control={form.control}
                                                        name={`items.${index}.product`}
                                                        render={({ field }) => (
                                                            <TextareaAutosize
                                                                field={field}
                                                                placeholder="Nombre producto..."
                                                                className="resize-none overflow-hidden"
                                                            />
                                                        )}
                                                        />
                                                    </TableCell>
                                                    {isReplicationMode && (
                                                        <TableCell className="text-center font-medium align-top pt-5">{field.lastQuantity}</TableCell>
                                                    )}
                                                    <TableCell className="px-1 align-top">
                                                        <FormField control={form.control} name={`items.${index}.quantity`} render={({ field }) => (<Input type="number" {...field} className="w-20"/>)} />
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                                <Button type="button" variant="outline" className="mt-4 w-full" onClick={() => append({ id: generateId('IT'), product: '', quantity: 1, lastQuantity: 0 })}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Agregar Artículo
                                </Button>
                                <FormMessage>{form.formState.errors.items?.message || (form.formState.errors.items as any)?.root?.message}</FormMessage>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </ScrollArea>
            <SheetFooter className="pt-6">
                <Button type="button" variant="outline" onClick={() => onClose()}>Cancelar</Button>
                <Button type="submit" disabled={isPending}>
                    {isPending ? 'Guardando...' : 'Guardar'}
                </Button>
            </SheetFooter>
          </form>
        </Form>
        <AlertDialog open={itemToDelete !== null} onOpenChange={(open) => !open && setItemToDelete(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>¿Confirmas la eliminación?</AlertDialogTitle>
                    <AlertDialogDescription>
                       Esta acción eliminará el artículo del pedido actual.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={confirmDeleteItem} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Eliminar
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      </SheetContent>
    </Sheet>
  );
}
