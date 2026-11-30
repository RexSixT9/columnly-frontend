import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import { GalleryThumbnailsIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';
import { cn, htmlToText } from '@/lib/utils';
import { Tiptap } from './Tiptap';

type BlogFormData = {
  title: string;
  content: string;
  banner_image?: File;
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

type FormErrors = {
  title?: string;
  content?: string;
  banner?: string;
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
  const [errors, setErrors] = useState<FormErrors>({});
  const [pendingDraftSave, setPendingDraftSave] = useState<BlogFormData | null>(
    null,
  );

  const [bannerPreview, setBannerPreview] = useState<string | undefined>(
    defaultValues?.bannerUrl,
  );
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const status = defaultValues?.status || 'draft';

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
      className='relative flex min-w-0 flex-col gap-5'
      onSubmit={(event) => {
        event.preventDefault();
        const submitter = (event.nativeEvent as SubmitEvent)
          .submitter as HTMLButtonElement | null;
        const nextStatus =
          (submitter?.dataset.status as BlogStatus | undefined) ?? 'draft';

        const nextErrors: FormErrors = {};
        if (!data.title.trim()) {
          nextErrors.title = 'Add a title before saving.';
        }
        if (!htmlToText(data.content).trim()) {
          nextErrors.content = 'Add some content before saving.';
        }
        if (!bannerPreview) {
          nextErrors.banner = 'Add a banner image before saving.';
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
          toast.error('Please fix the highlighted fields.');
          return;
        }

        const payload: BlogFormData = {
          title: data.title,
          content: data.content,
          banner_image: data.banner_image,
        };

        if (status === 'published' && nextStatus === 'draft') {
          setPendingDraftSave(payload);
          return;
        }

        onSubmit(payload, nextStatus);
      }}
    >
      <FieldGroup className='gap-5'>
        <Field data-invalid={Boolean(errors.banner)}>
          <FieldLabel
            htmlFor='banner_image'
            className='sr-only'
          >
            Blog banner image
          </FieldLabel>
          <Input
            ref={bannerInputRef}
            id='banner_image'
            type='file'
            name='banner_image'
            className='sr-only'
            accept='image/jpg, image/jpeg, image/png, image/webp'
            aria-invalid={Boolean(errors.banner)}
            aria-describedby='banner-hint'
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
              setErrors((prev) => ({ ...prev, banner: undefined }));
            }}
          />

          <div className='relative isolate min-h-18'>
            {bannerPreview ? (
              <AnimatePresence>
                <motion.figure
                  className='relative aspect-[21/9] max-h-60 w-full overflow-hidden rounded-xl border'
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  <img
                    src={bannerPreview}
                    alt='Banner Preview'
                    className='size-full object-cover'
                  />
                  <div className='absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-linear-to-t from-black/70 p-3'>
                    <Button
                      variant='secondary'
                      size='sm'
                      asChild
                    >
                      <Label htmlFor='banner_image'>Replace</Label>
                    </Button>
                    {data.banner_image && (
                      <Button
                        variant='destructive'
                        size='icon'
                        disabled={isSubmitting}
                        aria-label='Clear selected image'
                        onClick={() => {
                          setData((prev) => ({
                            ...prev,
                            banner_image: undefined,
                          }));
                          setBannerPreview(defaultValues?.bannerUrl);
                          if (bannerInputRef.current) {
                            bannerInputRef.current.value = '';
                          }
                        }}
                      >
                        <XIcon />
                      </Button>
                    )}
                  </div>
                </motion.figure>
              </AnimatePresence>
            ) : (
              <Button
                variant='outline'
                className='absolute top-0.5 left-0.5'
                asChild
              >
                <Label htmlFor='banner_image'>
                  <GalleryThumbnailsIcon data-icon='inline-start' />
                  Add Banner Image
                </Label>
              </Button>
            )}
          </div>

          <FieldDescription id='banner-hint'>
            {defaultValues?.bannerUrl && !data.banner_image
              ? 'Upload a new image to replace the current banner. JPG, PNG or WEBP, up to 2MB.'
              : 'JPG, PNG or WEBP. Max size: 2MB.'}
          </FieldDescription>
          {data.banner_image && (
            <p className='min-w-0 truncate text-xs text-muted-foreground'>
              {data.banner_image.name} ·{' '}
              {(data.banner_image.size / 1024 / 1024).toFixed(1)} MB
            </p>
          )}
          {errors.banner && (
            <FieldError errors={[{ message: errors.banner }]} />
          )}
        </Field>

        <Field
          data-invalid={Boolean(errors.title)}
          className='[&_textarea]:border-0 [&_textarea]:bg-transparent [&_textarea]:px-0 [&_textarea]:shadow-none [&_textarea]:text-2xl [&_textarea]:font-semibold [&_textarea]:tracking-tight [&_textarea]:focus-visible:ring-0 sm:[&_textarea]:text-4xl'
        >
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
            aria-invalid={Boolean(errors.title)}
            aria-describedby='title-count'
            className='resize-none px-0'
            placeholder='Blog Title'
            value={data.title}
            disabled={isSubmitting}
            onChange={(e) => {
              setData((prev) => ({ ...prev, title: e.target.value }));
              if (e.target.value.trim()) {
                setErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
          />
          <p
            id='title-count'
            className='text-right text-xs text-muted-foreground tabular-nums'
          >
            {data.title.length}/180
          </p>
          {errors.title && <FieldError errors={[{ message: errors.title }]} />}
        </Field>

        <Field data-invalid={Boolean(errors.content)}>
          <FieldLabel
            id='content-label'
            htmlFor='content'
            className='sr-only'
          >
            Blog content
          </FieldLabel>
          <div
            className={cn(
              'relative min-w-0 rounded-xl border inset-ring-border',
              errors.content && 'border-destructive',
            )}
          >
            <Tiptap
              id='content'
              editorProps={{
                attributes: {
                  'aria-labelledby': 'content-label',
                  'aria-invalid': String(Boolean(errors.content)),
                },
              }}
              onUpdate={({ editor }) => {
                const content = editor.getHTML();
                setData((prev) => ({ ...prev, content }));
                if (htmlToText(content).trim()) {
                  setErrors((prev) => ({ ...prev, content: undefined }));
                }
              }}
              content={data.content}
              editable={!isSubmitting}
            />
          </div>
          {errors.content && (
            <FieldError errors={[{ message: errors.content }]} />
          )}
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

      <AlertDialog
        open={Boolean(pendingDraftSave)}
        onOpenChange={(open) => {
          if (!open) setPendingDraftSave(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Move this blog to drafts?</AlertDialogTitle>
            <AlertDialogDescription>
              Readers will no longer be able to find or open this article.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              type='button'
              onClick={() => {
                if (pendingDraftSave) onSubmit(pendingDraftSave, 'draft');
                setPendingDraftSave(null);
              }}
            >
              Move to drafts
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
};
