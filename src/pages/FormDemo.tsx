import { useState } from 'react'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { Link } from 'react-router-dom'

// Yup Schema Validation
const SignupSchema = Yup.object().shape({
  fullName: Yup.string()
    .min(3, 'Nama minimal harus 3 karakter')
    .max(50, 'Nama tidak boleh lebih dari 50 karakter')
    .required('Nama lengkap wajib diisi'),
  email: Yup.string()
    .email('Format alamat email tidak valid')
    .required('Alamat email wajib diisi'),
  password: Yup.string()
    .min(8, 'Kata sandi minimal harus 8 karakter')
    .matches(/[A-Z]/, 'Kata sandi harus mengandung minimal satu huruf kapital')
    .matches(/[0-9]/, 'Kata sandi harus mengandung minimal satu angka')
    .required('Kata sandi wajib diisi'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Kata sandi harus cocok')
    .required('Silakan konfirmasi kata sandi Anda'),
  agreeToTerms: Yup.boolean()
    .oneOf([true], 'Anda harus menyetujui syarat dan ketentuan')
    .required('Wajib diisi'),
})

export default function FormDemo() {
  const [submittedData, setSubmittedData] = useState<any>(null)
  const [isSubmittingSimulated, setIsSubmittingSimulated] = useState(false)

  return (
    <div className="form-container">
      <header className="page-header">
        <Link to="/" className="back-link">← Kembali ke Beranda</Link>
        <h1>Validasi Formik & Yup</h1>
        <p className="subtitle">Validasi skema sisi klien premium dengan umpan balik waktu nyata.</p>
      </header>

      <div className="form-split">
        {/* Registration Form */}
        <div className="card card-form">
          <h2>Buat Akun</h2>
          <Formik
            initialValues={{
              fullName: '',
              email: '',
              password: '',
              confirmPassword: '',
              agreeToTerms: false,
            }}
            validationSchema={SignupSchema}
            onSubmit={(values, { resetForm }) => {
              setIsSubmittingSimulated(true)
              // Simulate API submission
              setTimeout(() => {
                setSubmittedData(values)
                setIsSubmittingSimulated(false)
                resetForm()
              }, 1500)
            }}
          >
            {({ errors, touched, isValid, dirty }) => (
              <Form className="custom-form">
                <div className="form-group">
                  <label htmlFor="fullName">Nama Lengkap</label>
                  <Field
                    name="fullName"
                    type="text"
                    placeholder="John Doe"
                    className={`form-input ${touched.fullName && errors.fullName ? 'input-error' : ''} ${touched.fullName && !errors.fullName ? 'input-success' : ''}`}
                  />
                  <ErrorMessage name="fullName" component="div" className="error-message" />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Alamat Email</label>
                  <Field
                    name="email"
                    type="email"
                    placeholder="john@example.com"
                    className={`form-input ${touched.email && errors.email ? 'input-error' : ''} ${touched.email && !errors.email ? 'input-success' : ''}`}
                  />
                  <ErrorMessage name="email" component="div" className="error-message" />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Kata Sandi</label>
                  <Field
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    className={`form-input ${touched.password && errors.password ? 'input-error' : ''} ${touched.password && !errors.password ? 'input-success' : ''}`}
                  />
                  <ErrorMessage name="password" component="div" className="error-message" />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Konfirmasi Kata Sandi</label>
                  <Field
                    name="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    className={`form-input ${touched.confirmPassword && errors.confirmPassword ? 'input-error' : ''} ${touched.confirmPassword && !errors.confirmPassword ? 'input-success' : ''}`}
                  />
                  <ErrorMessage name="confirmPassword" component="div" className="error-message" />
                </div>

                <div className="form-group-checkbox">
                  <label className="checkbox-label">
                    <Field type="checkbox" name="agreeToTerms" className="form-checkbox" />
                    <span className="checkbox-custom-text">
                      Saya menyetujui <a href="#terms" onClick={(e) => e.preventDefault()}>Syarat & Ketentuan</a> & <a href="#privacy" onClick={(e) => e.preventDefault()}>Kebijakan Privasi</a>
                    </span>
                  </label>
                  <ErrorMessage name="agreeToTerms" component="div" className="error-message" />
                </div>

                <button
                  type="submit"
                  disabled={!(isValid && dirty) || isSubmittingSimulated}
                  className="btn btn-primary btn-block"
                >
                  {isSubmittingSimulated ? (
                    <span className="flex-align">
                      <span className="spinner spinner-white"></span>
                      Mendaftarkan Akun...
                    </span>
                  ) : (
                    'Kirim Pendaftaran'
                  )}
                </button>
              </Form>
            )}
          </Formik>
        </div>

        {/* Results Panel */}
        <div className="card card-results">
          <h2>Status Pendaftaran</h2>
          {submittedData ? (
            <div className="success-panel fade-in">
              <div className="success-icon">✓</div>
              <h3>Akun Terdaftar!</h3>
              <p className="success-message">Berhasil divalidasi dengan skema Yup, dan simulasi pengiriman basis data selesai.</p>
              
              <div className="submission-summary">
                <h4>Payload Dikirim:</h4>
                <pre className="payload-box">
                  {JSON.stringify({
                    fullName: submittedData.fullName,
                    email: submittedData.email,
                    password: '•'.repeat(submittedData.password.length),
                    agreeToTerms: submittedData.agreeToTerms
                  }, null, 2)}
                </pre>
              </div>
              <button className="btn btn-outline btn-block" onClick={() => setSubmittedData(null)}>
                Hapus & Kirim Lainnya
              </button>
            </div>
          ) : (
            <div className="empty-panel">
              <span className="empty-icon">📝</span>
              <h3>Menunggu Pengiriman</h3>
              <p>Isi formulir dengan detail yang benar lalu tekan kirim. Payload akan diambil dan ditampilkan di sini.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
