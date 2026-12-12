import { createTheme, alpha } from '@mui/material/styles'

/* ============================================================
 * EcoStock — Design system "Industrial Supply Chain"
 * Bleu nuit (structure) + orange sécurité (action),
 * titres forts en Montserrat, corps de texte en Inter.
 * ============================================================ */

export const BRAND = {
  navy: '#0b1b33',
  navyLight: '#13294b',
  navyDeep: '#07111f',
  orange: '#f26b1d',
  orangeLight: '#ff8a3d',
  orangeDark: '#d2560c',
  steel: '#5b6b82',
}

const headingFont = '"Montserrat", "Inter", "Helvetica", "Arial", sans-serif'
const bodyFont = '"Inter", "Roboto", "Helvetica", "Arial", sans-serif'

const buildTheme = (mode) => {
  const isDark = mode === 'dark'

  const palette = {
    mode,
    primary: {
      main: isDark ? BRAND.orangeLight : BRAND.orange,
      light: isDark ? '#ffa566' : BRAND.orangeLight,
      dark: BRAND.orangeDark,
      contrastText: '#ffffff',
    },
    secondary: {
      main: isDark ? '#7fa3d9' : BRAND.navyLight,
      light: isDark ? '#a9c2e8' : '#2a4572',
      dark: isDark ? '#5a83c2' : BRAND.navy,
      contrastText: '#ffffff',
    },
    info: {
      main: isDark ? '#60a5fa' : '#2563eb',
      light: '#93c5fd',
      dark: '#1d4ed8',
    },
    success: {
      main: isDark ? '#34d399' : '#16a34a',
      light: '#4ade80',
      dark: '#15803d',
    },
    warning: {
      main: isDark ? '#fbbf24' : '#e59e0b',
      light: '#fcd34d',
      dark: '#b45309',
    },
    error: {
      main: isDark ? '#f87171' : '#dc2626',
      light: '#fca5a5',
      dark: '#b91c1c',
    },
    background: {
      default: isDark ? '#08111f' : '#f3f5f9',
      paper: isDark ? '#101d33' : '#ffffff',
    },
    text: isDark
      ? { primary: '#f1f5fb', secondary: '#a8b6cc', disabled: '#5f6f88' }
      : { primary: '#0b1b33', secondary: '#55657d', disabled: '#a0aabb' },
    divider: isDark ? 'rgba(148, 170, 205, 0.14)' : 'rgba(11, 27, 51, 0.09)',
    grey: isDark
      ? { 50: '#0b1628', 100: '#101d33', 200: '#1b2b46', 300: '#2a3d5c', 400: '#5f6f88', 500: '#8796ad', 600: '#a8b6cc', 700: '#cfd8e6', 800: '#e6ecf5', 900: '#f6f8fc' }
      : { 50: '#f7f9fc', 100: '#eef2f7', 200: '#e1e7ef', 300: '#c9d2df', 400: '#97a3b6', 500: '#6b7890', 600: '#4a5870', 700: '#33425a', 800: '#1c2b45', 900: '#0b1b33' },
  }

  const paperBorder = `1px solid ${palette.divider}`

  return createTheme({
    palette,
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: bodyFont,
      h1: { fontFamily: headingFont, fontWeight: 800, fontSize: '2.5rem', lineHeight: 1.15, letterSpacing: '-0.01em' },
      h2: { fontFamily: headingFont, fontWeight: 800, fontSize: '2rem', lineHeight: 1.2 },
      h3: { fontFamily: headingFont, fontWeight: 800, fontSize: '1.65rem', lineHeight: 1.25 },
      h4: { fontFamily: headingFont, fontWeight: 800, fontSize: '1.4rem', lineHeight: 1.3, letterSpacing: '0.01em' },
      h5: { fontFamily: headingFont, fontWeight: 700, fontSize: '1.15rem', lineHeight: 1.35 },
      h6: { fontFamily: headingFont, fontWeight: 700, fontSize: '1rem', lineHeight: 1.4 },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      body1: { fontSize: '0.95rem', lineHeight: 1.55 },
      body2: { fontSize: '0.875rem', lineHeight: 1.5 },
      overline: { fontFamily: headingFont, fontWeight: 700, letterSpacing: '0.14em' },
      button: { fontFamily: headingFont, fontWeight: 700, fontSize: '0.82rem', letterSpacing: '0.04em', textTransform: 'uppercase' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: palette.background.default,
            scrollbarColor: `${isDark ? '#2a3d5c' : '#c9d2df'} transparent`,
          },
          '::selection': { backgroundColor: alpha(BRAND.orange, 0.25) },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: '8px 18px',
            transition: 'all .2s ease',
          },
          sizeSmall: { padding: '5px 12px', fontSize: '0.74rem' },
          sizeLarge: { padding: '12px 26px' },
          containedPrimary: {
            boxShadow: `0 6px 16px ${alpha(BRAND.orange, 0.28)}`,
            '&:hover': {
              boxShadow: `0 8px 22px ${alpha(BRAND.orange, 0.38)}`,
              transform: 'translateY(-1px)',
            },
          },
          outlined: {
            borderWidth: 1.5,
            '&:hover': { borderWidth: 1.5 },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            transition: 'all .2s ease',
            '&:hover': { backgroundColor: alpha(palette.primary.main, 0.08) },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          rounded: { borderRadius: 12 },
          elevation1: {
            boxShadow: isDark ? '0 1px 2px rgba(0,0,0,.5)' : '0 1px 3px rgba(11,27,51,.06), 0 1px 2px rgba(11,27,51,.04)',
            border: paperBorder,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            border: paperBorder,
            boxShadow: isDark ? '0 2px 10px rgba(0,0,0,.35)' : '0 2px 12px rgba(11,27,51,.05)',
            transition: 'box-shadow .25s ease, transform .25s ease, border-color .25s ease',
            '&:hover': {
              boxShadow: isDark ? '0 10px 28px rgba(0,0,0,.5)' : '0 12px 28px rgba(11,27,51,.10)',
            },
          },
        },
      },
      MuiCardHeader: {
        styleOverrides: {
          title: { fontFamily: headingFont, fontWeight: 700 },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: 'none',
            borderBottom: paperBorder,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: { borderRight: 'none' },
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined' },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundColor: isDark ? alpha('#ffffff', 0.03) : '#ffffff',
            '& .MuiOutlinedInput-notchedOutline': { borderColor: isDark ? 'rgba(148,170,205,.25)' : 'rgba(11,27,51,.16)' },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: palette.primary.main },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 2, borderColor: palette.primary.main },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: { '&.Mui-focused': { color: palette.primary.main } },
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: { borderRadius: 12 },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            '& .MuiTableCell-head': {
              backgroundColor: isDark ? '#0b1628' : BRAND.navy,
              color: '#ffffff',
              fontFamily: headingFont,
              fontWeight: 700,
              fontSize: '0.72rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              borderBottom: `3px solid ${palette.primary.main}`,
            },
            '& .MuiTableCell-head .MuiTableSortLabel-root, & .MuiTableCell-head .MuiTableSortLabel-root:hover, & .MuiTableCell-head .MuiTableSortLabel-root.Mui-active': {
              color: '#ffffff',
            },
            '& .MuiTableCell-head .MuiTableSortLabel-icon': { color: `${palette.primary.light} !important` },
            '& .MuiTableCell-head .MuiCheckbox-root': { color: '#ffffff' },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: 'background-color .15s ease',
            '&.MuiTableRow-hover:hover': { backgroundColor: alpha(palette.primary.main, isDark ? 0.08 : 0.05) },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottom: paperBorder },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 6, fontWeight: 600 },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: { height: 3, borderRadius: '3px 3px 0 0', backgroundColor: palette.primary.main },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            fontFamily: headingFont,
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            fontSize: '0.8rem',
            '&.Mui-selected': { color: palette.primary.main },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: 14, border: paperBorder },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            fontFamily: headingFont,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.03em',
            fontSize: '1.05rem',
            borderBottom: `3px solid ${palette.primary.main}`,
            marginBottom: 12,
          },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: { fontFamily: headingFont, fontWeight: 700 },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: { borderRadius: 4, height: 5, backgroundColor: alpha(palette.primary.main, 0.15) },
          bar: { borderRadius: 4 },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: isDark ? '#f1f5fb' : BRAND.navy,
            color: isDark ? BRAND.navy : '#ffffff',
            fontSize: '0.78rem',
            fontWeight: 500,
            borderRadius: 6,
            padding: '6px 10px',
          },
          arrow: { color: isDark ? '#f1f5fb' : BRAND.navy },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: { borderRadius: 10, border: paperBorder, boxShadow: '0 12px 32px rgba(11,27,51,.16)' },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 10 },
        },
      },
      MuiSpeedDial: {
        styleOverrides: {
          fab: { boxShadow: `0 8px 22px ${alpha(BRAND.orange, 0.4)}` },
        },
      },
      MuiPaginationItem: {
        styleOverrides: {
          root: { fontWeight: 600 },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: { borderColor: palette.divider },
        },
      },
    },
  })
}

export const lightTheme = buildTheme('light')
export const darkTheme = buildTheme('dark')
