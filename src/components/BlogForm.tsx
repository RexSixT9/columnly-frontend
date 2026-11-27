import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip';

import { GalleryThumbnailsIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Tiptap } from './Tiptap';

type BlogFormData = {
  title: string;
  content: string;
  banner_image?: Blob;
};
type BlogStatus = 'draft' | 'published';
type FormDefaultValues = {
  title: string;
  content: string;
  bannerUrl: string;
  status: BlogStatus;
};

type BlogFormProps = {
  defaultValues?: FormDefaultValues;
  onSubmit: (formData: BlogFormData, status: BlogStatus) => void;
  isSubmitting?: boolean;
};

export const BlogForm: React.FC<BlogFormProps> = ({
  defaultValues,
  onSubmit,
  isSubmitting = false,
}) => {
  const [data, setData] = useState<BlogFormData>({
    title: defaultValues?.title || '',
    content: defaultValues?.content || '',
  });

  const [bannerPreview, setBannerPreview] = useState<string | undefined>(
    defaultValues?.bannerUrl,
  );

  const status = defaultValues?.status || 'draft';
  const hasBanner = useMemo(() => Boolean(bannerPreview), [bannerPreview]);

  // Release object URLs when a preview is replaced or the form unmounts.
  useEffect(() => {
    return () => {
      if (bannerPreview?.startsWith('blob:')) {
        URL.revokeObjectURL(bannerPreview);
      }
    };
  }, [bannerPreview]);

  return (
    <form
      className='relative flex flex-col gap-5'
      onSubmit={(event) => {
        event.preventDefault();
        const submitter = (event.nativeEvent as SubmitEvent)
          .submitter as HTMLButtonElement | null;
        const nextStatus =
          (submitter?.dataset.status as BlogStatus | undefined) ?? 'draft';

        onSubmit(
          {
            title: data.title,
            content: data.content,
            banner_image: data.banner_image,
          },
          nextStatus,
        );
      }}
    >
      <FieldGroup className='gap-5'>
        <Field>
          <FieldLabel
            htmlFor='banner_image'
            className='sr-only'
          >
            Blog banner image
          </FieldLabel>
          <div className='relative min-h-9 isolate'>
            {!hasBanner && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='outline'
                    className='absolute top-0.5 left-0.5 overflow-hidden'
                    asChild
                  >
                    <Label htmlFor='banner_image'>
                      <GalleryThumbnailsIcon data-icon='inline-start' />
                      Add Banner Image
                      <Input
                        id='banner_image'
                        type='file'
                        name='banner_image'
                        className='sr-only'
                        accept='image/jpg, image/jpeg, image/png, image/webp'
                        disabled={isSubmitting}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;

                          if (file.size > 2 * 1024 * 1024) {
                            toast.error('Banner image must be less than 2MB.');
                            e.target.value = '';
                            return;
                          }

                          setData((prev) => ({ ...prev, banner_image: file }));
                          setBannerPreview(URL.createObjectURL(file));
                        }}
                      />
                    </Label>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  Supported formats: JPG, PNG, WEBP. Max size: 2MB.
                </TooltipContent>
              </Tooltip>
            )}

            <AnimatePresence>
              {hasBanner && (
                <motion.figure
                  className='relative rounded-xl overflow-hidden border'
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 240 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{
                    type: 'spring',
                    visualDuration: 0.25,
                    bounce: 0.2,
                  }}
                >
                  <img
                    src={bannerPreview}
                    alt='Banner Preview'
                    className='size-full object-cover'
                  />
                  <Button
                    variant='destructive'
                    size='icon'
                    className='absolute top-2 right-2'
                    disabled={isSubmitting}
                    onClick={() => {
                      setData((prev) => ({
                        ...prev,
                        banner_image: undefined,
                      }));
                      setBannerPreview(undefined);
                    }}
                  >
                    <XIcon />
                  </Button>
                </motion.figure>
              )}
            </AnimatePresence>
          </div>
        </Field>

        <Field className='[&_textarea]:border-0 [&_textarea]:bg-transparent [&_textarea]:px-0 [&_textarea]:shadow-none [&_textarea]:text-2xl [&_textarea]:font-semibold [&_textarea]:tracking-tight [&_textarea]:focus-visible:ring-0 sm:[&_textarea]:text-4xl'>
          <FieldLabel
            htmlFor='title'
            className='sr-only'
          >
            Blog title
          </FieldLabel>
          <Textarea
            id='title'
            name='title'
            maxLength={180}
            className='resize-none px-0'
            placeholder='Blog Title'
            value={data.title}
            disabled={isSubmitting}
            onChange={(e) =>
              setData((prev) => ({ ...prev, title: e.target.value }))
            }
          />
        </Field>

        <Field>
          <FieldLabel className='sr-only'>Blog content</FieldLabel>
          <div className='relative border inset-ring-border rounded-xl'>
            <Tiptap
              onUpdate={({ editor }) => {
                setData((prev) => ({ ...prev, content: editor.getHTML() }));
              }}
              content={data.content}
              editable={!isSubmitting}
            />
          </div>
        </Field>
      </FieldGroup>

      <div className='sticky bottom-0 isolate flex flex-wrap items-center justify-end gap-2 bg-background py-4 after:pointer-events-none after:absolute after:bottom-full after:h-10 after:w-full after:bg-linear-to-t after:from-background after:to-transparent after:-z-10'>
        <Button
          type='submit'
          data-status='draft'
          variant='outline'
          disabled={isSubmitting}
        >
          {isSubmitting && <Spinner data-icon='inline-start' />}
          Save Draft
        </Button>
        <Button
          type='submit'
          data-status='published'
          disabled={isSubmitting}
        >
          {isSubmitting && <Spinner data-icon='inline-start' />}
          {status === 'draft' ? 'Publish' : 'Update'}
        </Button>
      </div>
    </form>
  );
};
