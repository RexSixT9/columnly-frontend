import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { motion } from 'motion/react';
import { FileQuestionIcon } from 'lucide-react';

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import type { ColumnDef } from '@tanstack/react-table';
import type { Variants } from 'motion/react';

interface BlogTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
}

const MotionTableBody = motion.create(TableBody);
const MotionTableRow = motion.create(TableRow);

const tableBodyVariants: Variants = {
  to: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const tableRowVariants: Variants = {
  from: { opacity: 0 },
  to: { opacity: 1, transition: { duration: 0.5 } },
};

const BlogTable = <TData, TValue>({
  columns,
  data,
}: BlogTableProps<TData, TValue>) => {
  // TanStack Table returns unstable function references by design; this table
  // is intentionally not memoized by React Compiler.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow
            key={headerGroup.id}
            className='border-none'
          >
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                colSpan={header.colSpan}
                className='bg-muted px-4 first:rounded-l-lg last:rounded-r-lg'
              >
                {header.isPlaceholder
                  ? null
                  : flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>

      <MotionTableBody
        variants={tableBodyVariants}
        initial='from'
        animate='to'
      >
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => (
            <MotionTableRow
              key={row.id}
              data-state={row.getIsSelected() && 'selected'}
              variants={tableRowVariants}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className='max-w-max min-h-16 px-4 py-3'
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </MotionTableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={columns.length}
              className='p-0'
            >
              <Empty className='border-none py-10'>
                <EmptyHeader>
                  <EmptyMedia variant='icon'>
                    <FileQuestionIcon />
                  </EmptyMedia>
                  <EmptyTitle>No blogs found</EmptyTitle>
                  <EmptyDescription>
                    There is nothing to display here yet.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </TableCell>
          </TableRow>
        )}
      </MotionTableBody>
    </Table>
  );
};

export default BlogTable;
