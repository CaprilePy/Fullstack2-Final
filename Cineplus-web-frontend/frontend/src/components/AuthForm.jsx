// Formulario compartido por Login y Registro, hecho con React-Bootstrap
import { useState } from 'react';
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap';

export const AuthForm = ({ titulo, campos, validar, onEnviar, boton, children }) => {
  // Estados: valores escritos, errores por campo, error del servidor y envío en curso
  const [valores, setValores] = useState(() => Object.fromEntries(campos.map((c) => [c.name, ''])));
  // Estado: errores
  const [errores, setErrores] = useState({});
  // Estado: error
  const [error, setError] = useState('');
  // Estado: cargando
  const [cargando, setCargando] = useState(false);

  // Valida en JavaScript antes de llamar a la API
  const enviar = async (e) => {
    e.preventDefault();
    const nuevos = validar(valores);
    setErrores(nuevos);
    setError('');
    if (Object.keys(nuevos).length) return; // hay errores: no se envía
    setCargando(true);
    try {
      await onEnviar(valores);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    // Grilla responsiva: ancho completo en celular, angosta en pantallas grandes
    <Row className="justify-content-center py-4">
      <Col xs={12} md={7} lg={5}>
        <Card body className="auth-card">
          <h1 className="section-title text-center">{titulo}</h1>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form noValidate onSubmit={enviar}>
            {/* Cada campo tiene label asociado (controlId), autocomplete y sugerencia */}
            {campos.map(({ name, label, ...props }) => (
              <Form.Group className="mb-3" controlId={name} key={name}>
                <Form.Label>{label}</Form.Label>
                <Form.Control {...props} name={name} value={valores[name]} isInvalid={!!errores[name]}
                  onChange={(e) => setValores({ ...valores, [name]: e.target.value })} />
                <Form.Control.Feedback type="invalid">{errores[name]}</Form.Control.Feedback>
              </Form.Group>
            ))}
            <Button type="submit" className="w-100" disabled={cargando}>{cargando ? 'Enviando…' : boton}</Button>
          </Form>
          {children}
        </Card>
      </Col>
    </Row>
  );
};
