import { EditorProvider } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Placeholder } from '@tiptap/extensions';

import type { EditorProviderProps } from '@tiptap/react';
import { Toolbar } from './Toolbar';
type TiptapProps = Omit<
  EditorProviderProps,
  'extensions' | 'slotBefore' | 'editorProps'
> & {
  id?: string;
  editorProps?: EditorProviderProps['editorProps'];
};

const extensions = [
  StarterKit.configure({
    bulletList: {
      keepMarks: true,
      keepAttributes: false,
    },
    orderedList: {
      keepMarks: true,
      keepAttributes: false,
    },
  }),
  Placeholder.configure({
    placeholder: 'Write your content here...',
  }),
];

export const Tiptap: React.FC<TiptapProps> = ({
  id,
  editorProps,
  ...props
}) => {
  return (
    <EditorProvider
      {...props}
      extensions={extensions}
      editorContainerProps={{ className: '@container/editor p-4' }}
      editorProps={{
        ...editorProps,
        attributes: {
          ...editorProps?.attributes,
          ...(id ? { id } : {}),
        },
      }}
      slotBefore={
        <Toolbar className='sticky top-0 z-10 rounded-t-xl bg-background' />
      }
    />
  );
};
