import { Card, CardContent, CardActionArea, Typography, Box } from '@mui/material';
import { Chip } from '@nagiyu/ui';
import { ReactNode } from 'react';

interface ToolCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  href: string;
  category?: string;
}

export default function ToolCard({ title, description, icon, href, category }: ToolCardProps) {
  return (
    // 同じ行に並ぶカードの下端をそろえるため、Grid のセルの高さいっぱいに伸ばす
    <Card sx={{ height: '100%' }}>
      <CardActionArea href={href} sx={{ height: '100%' }}>
        <CardContent>
          {/* アイコン */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: 80,
              mb: 2,
              color: 'primary.main',
            }}
          >
            {icon}
          </Box>

          {/* タイトル */}
          <Typography variant="h6" component="h2" gutterBottom align="center">
            {title}
          </Typography>

          {/* 説明 */}
          <Typography variant="body2" color="text.secondary" align="center">
            {description}
          </Typography>

          {/* カテゴリ（将来実装） */}
          {category && (
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
              <Chip size="sm">{category}</Chip>
            </Box>
          )}
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
