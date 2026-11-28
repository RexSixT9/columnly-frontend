import { Link } from 'react-router';
import { formatDistanceToNowStrict } from 'date-fns';

import { cn, htmlToText } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip';
import { AspectRatio } from '@/components/ui/aspect-ratio';

interface BlogCardProps extends React.ComponentProps<'div'> {
  bannerUrl: string;
  bannerWidth: number;
  bannerHeight: number;
  title: string;
  content: string;
  slug: string;
  authorName: string;
  publishedAt: string;
  size?: 'default' | 'sm';
}

export const BlogCard: React.FC<BlogCardProps> = ({
  bannerUrl,
  bannerWidth,
  bannerHeight,
  title,
  content,
  slug,
  authorName,
  publishedAt,
  size = 'default',
  className,
  ...props
}) => {
  return (
    <Card
      className={cn(
        'group relative h-full min-w-0 cursor-pointer pt-2 @container',
        size === 'default' && 'flex flex-col-reverse justify-end',
        size === 'sm' && 'grid grid-cols-[1fr_1.15fr] items-center gap-0 py-2',
        className,
      )}
      {...props}
    >
      <Link
        to={`/blogs/${slug}`}
        className='absolute inset-0 z-10'
        aria-label={title}
        viewTransition
      />
      <CardHeader
        className={cn(
          'min-w-0 gap-2',
          size === 'sm' && 'order-1 content-center py-3 ps-4',
        )}
      >
        <div className='flex items-center gap-2 text-sm text-muted-foreground font-medium'>
          <p className='@max-3xs:hidden'>{authorName}</p>
          <div className='size-1 bg-muted-foreground/50 rounded-full @max-3xs:hidden'>
            {' '}
          </div>
          <Tooltip delayDuration={250}>
            <TooltipTrigger className='relative z-20 cursor-default'>
              {formatDistanceToNowStrict(new Date(publishedAt), {
                addSuffix: true,
              })}
            </TooltipTrigger>
            <TooltipContent>
              {new Date(publishedAt).toLocaleString('en-US', {
                dateStyle: 'long',
                timeStyle: 'short',
              })}
            </TooltipContent>
          </Tooltip>
        </div>

        <CardTitle
          className={cn(
            'underline-offset-4 hover:underline leading-tight line-clamp-2 wrap-anywhere',
            size === 'default' && 'text-xl @md:text-2xl',
          )}
        >
          {title}
        </CardTitle>

        <CardDescription
          className={cn(
            'line-clamp-2 wrap-anywhere text-balance',
            size === 'sm' && '@max-2xs:hidden',
          )}
        >
          {htmlToText(content)}
        </CardDescription>
      </CardHeader>

      <CardContent className='min-w-0 px-2'>
        <AspectRatio
          ratio={21 / 9}
          className='rounded-lg overflow-hidden bg-muted-foreground/5'
        >
          {bannerUrl ? (
            <img
              src={bannerUrl}
              alt={title}
              width={bannerWidth}
              height={bannerHeight}
              className='object-cover size-full'
              loading='lazy'
            />
          ) : (
            <div className='flex items-center justify-center size-full bg-muted-foreground/10 text-muted-foreground'>
              <span className='text-sm'>No image available</span>
            </div>
          )}
        </AspectRatio>
      </CardContent>
    </Card>
  );
};
