import { useState } from 'react';
import type { FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';

type CommentFormProps = {
  onSubmit: (content: string) => Promise<boolean> | boolean;
  isSubmitting?: boolean;
  disabled?: boolean;
};

export const CommentForm = ({
  onSubmit,
  isSubmitting = false,
  disabled = false,
}: CommentFormProps) => {
  const [content, setContent] = useState('');
  const hasContent = content.trim().length > 0;
  const isInvalid = content.length > 0 && !hasContent;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasContent || isSubmitting || disabled) return;

    const submitted = await onSubmit(content.trim());
    if (submitted) setContent('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup className='gap-3'>
        <Field
          data-invalid={isInvalid}
          data-disabled={disabled || isSubmitting}
        >
          <FieldLabel
            htmlFor='comment-content'
            className='sr-only'
          >
            Your comment
          </FieldLabel>
          <Textarea
            id='comment-content'
            name='content'
            value={content}
            maxLength={1000}
            rows={3}
            placeholder='Join the conversation...'
            aria-invalid={isInvalid}
            disabled={disabled || isSubmitting}
            onChange={(event) => setContent(event.target.value)}
          />
          <FieldDescription className='self-end text-xs'>
            {content.length}/1000
          </FieldDescription>
        </Field>

        <div className='flex justify-end'>
          <Button
            type='submit'
            disabled={!hasContent || isSubmitting || disabled}
          >
            {isSubmitting && <Spinner data-icon='inline-start' />}
            Post Comment
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
};
