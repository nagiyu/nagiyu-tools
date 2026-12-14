'use client';

import { Card, CardContent, CardActionArea, Typography, Box } from '@mui/material';
import { Chip } from '@nagiyu/ui';
import NextLink from 'next/link';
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
    <Card>
      {/* 素の <a> だとページ全体を読み込み直すため、Next.js のクライアント側の遷移で移る */}
      <CardActionArea LinkComponent={NextLink} href={href}>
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
