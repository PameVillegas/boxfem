import React, { useEffect, useState } from 'react'
import { Card, Typography, Row, Col, Spin, Alert, Progress, Empty, Button, Tag } from 'antd'
import { portalAPI } from '../services/api'

const { Title, Text } = Typography

const pink = '#ff1493'
const cardStyle = {
  background: '#141414',
  border: '1px solid #292029',
  borderRadius: 16,
  padding: 16
}

function YearSummary() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const loadSummary = async () => {
    setLoading(true)
    setError(false)

    try {
      const token = localStorage.getItem('clientToken')
      const config = { headers: { Authorization: `Bearer ${token}` } }
      const response = await portalAPI.getYearSummary(config)
      setSummary(response.data)
    } catch (err) {
      console.error('Error al cargar resumen anual:', err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSummary()
  }, [])

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '70px 20px' }}>
        <Spin size="large" />
        <Text style={{ display: 'block', color: '#888', marginTop: 16 }}>
          Preparando tu resumen de 2026...
        </Text>
      </div>
    )
  }

  if (error) {
    return (
      <Card style={cardStyle}>
        <Alert
          type="error"
          showIcon
          message="No pudimos cargar tu resumen"
          description="Intentá nuevamente dentro de unos segundos."
        />
        <Button
          block
          onClick={loadSummary}
          style={{ marginTop: 16, background: pink, color: '#fff', border: 'none' }}
        >
          Reintentar
        </Button>
      </Card>
    )
  }

  if (!summary) return null

  const monthlyCounts = summary.monthlyCounts || []
  const achievements = summary.achievements || []
  const maxMonthly = Math.max(1, ...monthlyCounts.map(item => item.count))
  const unlocked = achievements.filter(item => item.unlocked).length

  return (
    <div style={{ paddingBottom: 20 }}>
      <div style={{
        background: 'linear-gradient(145deg, #351027, #171017 65%, #0e0e0e)',
        border: '1px solid rgba(255,20,147,0.35)',
        borderRadius: 20,
        padding: '28px 20px',
        textAlign: 'center',
        marginBottom: 18
      }}>
        <div style={{ fontSize: 42, marginBottom: 8 }}>🏆</div>
        <Text style={{ color: '#ff9acb', fontSize: 11, letterSpacing: 3 }}>
          FEMMBOX GYM PRESENTA
        </Text>
        <Title level={2} style={{ color: '#fff', margin: '10px 0 6px' }}>
          Mi año en Femmbox
        </Title>
        <Title level={3} style={{ color: pink, margin: 0, fontSize: 34 }}>
          2026
        </Title>
        <Text style={{ color: '#c5aaba', display: 'block', marginTop: 12 }}>
          Cada entrenamiento cuenta. Cada esfuerzo te transforma.
        </Text>
      </div>

      <Card style={{ ...cardStyle, marginBottom: 14, textAlign: 'center' }}>
        <Text style={{ color: '#aaa', fontSize: 13 }}>Este año entrenaste</Text>
        <div style={{ color: pink, fontSize: 58, fontWeight: 800, lineHeight: 1.3 }}>
          {summary.totalAttendances}
        </div>
        <Text style={{ color: '#fff', fontSize: 15 }}>
          {summary.totalAttendances === 1 ? 'entrenamiento' : 'entrenamientos'}
        </Text>
        <div style={{ marginTop: 14 }}>
          <Tag color="magenta">{summary.activeMonths} meses con actividad</Tag>
        </div>
      </Card>

      <Row gutter={[10, 10]} style={{ marginBottom: 14 }}>
        <Col span={12}>
          <Card style={{ ...cardStyle, height: '100%' }}>
            <div style={{ fontSize: 24 }}>🔥</div>
            <Text style={{ color: '#888', fontSize: 11, display: 'block', marginTop: 8 }}>
              Tu mejor racha
            </Text>
            <Title level={3} style={{ color: '#fff', margin: '4px 0' }}>
              {summary.longestStreak}
            </Title>
            <Text style={{ color: '#888', fontSize: 11 }}>
              {summary.longestStreak === 1 ? 'día consecutivo' : 'días consecutivos'}
            </Text>
          </Card>
        </Col>
        <Col span={12}>
          <Card style={{ ...cardStyle, height: '100%' }}>
            <div style={{ fontSize: 24 }}>🌟</div>
            <Text style={{ color: '#888', fontSize: 11, display: 'block', marginTop: 8 }}>
              Tu mes más activo
            </Text>
            <Title level={4} style={{ color: pink, margin: '8px 0' }}>
              {summary.mostActiveMonth || 'Aún no hay'}
            </Title>
            <Text style={{ color: '#888', fontSize: 11 }}>
              {summary.mostActiveMonth
                ? `${maxMonthly} entrenamientos`
                : 'Te esperamos en Femmbox'}
            </Text>
          </Card>
        </Col>
      </Row>

      <Card style={{ ...cardStyle, marginBottom: 14 }}>
        <Title level={5} style={{ color: '#fff', marginTop: 0 }}>
          📅 Tu año mes a mes
        </Title>

        {summary.totalAttendances === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={<Text style={{ color: '#888' }}>Todavía no hay asistencias registradas en 2026.</Text>}
          />
        ) : (
          <div>
            {monthlyCounts.map(item => (
              <div key={item.month} style={{ marginBottom: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <Text style={{ color: '#ccc', fontSize: 12 }}>{item.month}</Text>
                  <Text style={{ color: item.count > 0 ? pink : '#666', fontSize: 12 }}>
                    {item.count}
                  </Text>
                </div>
                <Progress
                  percent={Math.round((item.count / maxMonthly) * 100)}
                  showInfo={false}
                  strokeColor={pink}
                  trailColor="#292029"
                  size="small"
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card style={{ ...cardStyle, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <Title level={5} style={{ color: '#fff', marginTop: 0 }}>
            🏅 Tus logros
          </Title>
          <Tag color="magenta">{unlocked}/{achievements.length}</Tag>
        </div>

        {achievements.map(item => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 0',
              borderBottom: '1px solid #292029',
              opacity: item.unlocked ? 1 : 0.48
            }}
          >
            <div style={{ fontSize: 25 }}>
              {item.unlocked ? '🏆' : '🔒'}
            </div>
            <div style={{ flex: 1 }}>
              <Text style={{ color: item.unlocked ? '#fff' : '#999', fontWeight: 600, display: 'block' }}>
                {item.title}
              </Text>
              <Text style={{ color: '#888', fontSize: 11 }}>
                {item.description}
              </Text>
            </div>
            <Tag color={item.unlocked ? 'magenta' : 'default'}>
              {item.unlocked ? 'Logrado' : `${item.threshold} entrenamientos`}
            </Tag>
          </div>
        ))}
      </Card>

      <div style={{
        background: 'linear-gradient(145deg, #25101f, #151015)',
        border: '1px solid rgba(255,20,147,0.25)',
        borderRadius: 18,
        padding: 22,
        textAlign: 'center'
      }}>
        <div style={{ fontSize: 34, marginBottom: 10 }}>💗</div>
        <Title level={4} style={{ color: '#fff', marginTop: 0 }}>
          Gracias por ser parte de Femmbox
        </Title>
        <Text style={{ color: '#c7aaba', lineHeight: 1.8 }}>
          Cada vez que elegiste venir, hiciste algo por vos.
          Celebramos tu esfuerzo, tu constancia y cada paso de este camino.
        </Text>
        <Title level={3} style={{ color: pink, marginBottom: 4, marginTop: 20 }}>
          ¡Vamos por un 2027 más fuerte!
        </Title>
        <Text style={{ color: '#888', fontSize: 12 }}>
          Tu historia continúa. 💪
        </Text>
      </div>
    </div>
  )
}

export default YearSummary